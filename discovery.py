"""Generate search and social metadata from the final, canonical HTML pages."""

import gzip
import json
import shutil
import struct
from html import escape
from pathlib import Path
from xml.etree import ElementTree as ET

SITE = "https://sigma-tribe.github.io/strata-sdk/"
DOCS = SITE + "docs/"
REPOSITORY = "https://github.com/Sigma-Tribe/strata-sdk"
NAMESPACE = "http://www.sitemaps.org/schemas/sitemap/0.9"
SIZE = (1280, 640)


def schema(url, title, description, image):
    website = {
        "@type": "WebSite",
        "@id": SITE + "#site",
        "url": SITE,
        "name": "Strata",
        "sameAs": REPOSITORY,
    }
    page = {
        "@type": "CollectionPage" if url == DOCS else "WebPage",
        "@id": url + "#page",
        "url": url,
        "name": title,
        "description": description,
        "inLanguage": "en",
        "isPartOf": {"@id": website["@id"]},
        "primaryImageOfPage": {
            "@type": "ImageObject",
            "url": image,
            "width": SIZE[0],
            "height": SIZE[1],
        },
    }
    if url != SITE:
        trail = [("Strata", SITE), ("Documentation", DOCS)]
        if url != DOCS:
            heading = title.removesuffix(" - Strata Docs")
            trail.append((heading, url))
            page["mainEntity"] = {
                "@type": "TechArticle",
                "headline": heading,
                "description": description,
                "image": image,
                "url": url,
                "inLanguage": "en",
                "mainEntityOfPage": {"@id": page["@id"]},
            }
        page["breadcrumb"] = {
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": i, "name": name, "item": link}
                for i, (name, link) in enumerate(trail, start=1)
            ],
        }
    return {"@context": "https://schema.org", "@graph": [website, page]}


def head(url, title, description, image):
    alt = (
        "See inside every candle"
        if url == SITE
        else title.removesuffix(" - Strata Docs")
    )
    alt += ". A synthetic ES candle shows sell and buy volume at each price."
    shared = {
        "title": title,
        "description": description,
        "image": image,
        "image:alt": alt,
    }
    og = {
        **shared,
        "type": "website" if url in (SITE, DOCS) else "article",
        "url": url,
        "site_name": "Strata",
        "locale": "en_US",
        "image:type": "image/png",
        "image:width": str(SIZE[0]),
        "image:height": str(SIZE[1]),
    }
    twitter = {**shared, "card": "summary_large_image"}
    graph = json.dumps(schema(url, title, description, image), ensure_ascii=False)
    # Keep markup in a page title or description inside the JSON script.
    graph = graph.replace("<", r"\u003c")
    return "\n    ".join(
        [
            '<meta name="robots" content="index, follow, max-image-preview:large">',
            f'<link rel="sitemap" type="application/xml" href="{SITE}sitemap.xml">',
            *(f'<meta property="og:{k}" content="{escape(v)}">' for k, v in og.items()),
            *(
                f'<meta name="twitter:{k}" content="{escape(v)}">'
                for k, v in twitter.items()
            ),
            f'<script type="application/ld+json">{graph}</script>',
        ]
    )


def sitemap(folder, urls):
    # Only include canonical URLs. A build time isn't a page modification date.
    root = ET.Element("urlset", xmlns=NAMESPACE)
    for url in sorted(urls):
        ET.SubElement(ET.SubElement(root, "url"), "loc").text = url
    ET.indent(root)
    data = ET.tostring(root, encoding="utf-8", xml_declaration=True) + b"\n"
    (folder / "sitemap.xml").write_bytes(data)
    (folder / "sitemap.xml.gz").write_bytes(gzip.compress(data, mtime=0))


def publish(dist, pages):
    cards = dist / "social"
    cards.mkdir()
    urls = set()
    for path, page in pages.items():
        if path.name != "index.html":
            continue
        relative = path.relative_to(dist).as_posix().removesuffix("index.html")
        url = SITE + relative
        if page.canonical != [url]:
            raise ValueError(f"{path}: expected one canonical link to {url}")
        urls.add(url)
        name = "strata" if not relative else path.parent.name
        card = cards / (name + ".png")
        shutil.copyfile(Path(__file__).parent / "social" / card.name, card)
        image = SITE + "social/" + card.name
        tags = head(url, page.title, page.meta["description"], image)
        path.write_text(
            page.source.replace("</head>", tags + "\n  </head>", 1), encoding="utf-8"
        )
    sitemap(dist, urls)
    sitemap(dist / "docs", {url for url in urls if url.startswith(DOCS)})

    # Pages serves the top-level 404 for missing paths at any depth.
    error = dist / "docs/404.html"
    html = error.read_text(encoding="utf-8").replace(
        "</head>", '<meta name="robots" content="noindex">\n  </head>', 1
    )
    error.write_text(html, encoding="utf-8")
    (dist / "404.html").write_text(html, encoding="utf-8")


def validate_discovery(dist, pages):
    titles, descriptions, images, urls = set(), set(), set(), set()
    for path, page in pages.items():
        if path.name == "404.html":
            if page.meta.get("robots") != "noindex" or page.canonical or page.graphs:
                raise ValueError(f"{path}: error page is indexable")
            continue
        url = SITE + path.relative_to(dist).as_posix().removesuffix("index.html")
        meta = page.meta
        if (
            page.canonical != [url]
            or meta["og:url"] != url
            or "noindex" in meta["robots"]
        ):
            raise ValueError(f"{path}: conflicting search directives")
        urls.add(url)
        for key, seen, value in [
            ("title", titles, page.title),
            ("description", descriptions, meta["description"]),
            ("image", images, meta["og:image"]),
        ]:
            if (
                not value.strip()
                or value in seen
                or meta["og:" + key] != value
                or meta["twitter:" + key] != value
            ):
                raise ValueError(f"{path}: missing, inconsistent or repeated {key}")
            seen.add(value)

        image = meta["og:image"]
        if not image.startswith(SITE + "social/") or not meta["og:image:alt"]:
            raise ValueError(f"{path}: invalid social preview")
        data = (dist / image.removeprefix(SITE)).read_bytes()
        if (
            not data.startswith(b"\x89PNG\r\n\x1a\n")
            or struct.unpack(">II", data[16:24]) != SIZE
        ):
            raise ValueError(f"{path}: preview must be a {SIZE} PNG")
        (graph,) = page.graphs
        main = graph["@graph"][1]
        if (
            graph["@context"] != "https://schema.org"
            or main["url"] != url
            or main["name"] != page.title
        ):
            raise ValueError(f"{path}: invalid page schema")
        if url != SITE:
            trail = main["breadcrumb"]["itemListElement"]
            if trail[-1]["item"] != url or any(
                item["item"] not in {SITE, DOCS, url} for item in trail
            ):
                raise ValueError(f"{path}: broken breadcrumb trail")

    for folder, prefix in [(dist, SITE), (dist / "docs", DOCS)]:
        raw = (folder / "sitemap.xml").read_bytes()
        locations = [
            node.text for node in ET.fromstring(raw).iter(f"{{{NAMESPACE}}}loc")
        ]
        if locations != sorted(url for url in urls if url.startswith(prefix)):
            raise ValueError(f"{folder}: sitemap does not match canonical pages")
        if gzip.decompress((folder / "sitemap.xml.gz").read_bytes()) != raw:
            raise ValueError(f"{folder}: stale compressed sitemap")
    print(
        f"Verified metadata, previews, schema and sitemap coverage for {len(urls)} pages."
    )
