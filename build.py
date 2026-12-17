"""Build and check the standalone demo and the MkDocs guide for Pages."""

import json
import shutil
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"
SITE = "https://sigma-tribe.github.io/strata-sdk/"
DEMO = ("index.html", "chart.js", "style.css", "mark.svg", "strata.svg", ".nojekyll")


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.links = []
        self.ids = set()
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key == "id":
                self.ids.add(value)
            if key in ("href", "src") and value:
                self.links.append(value)


def validate():
    pages = {p: Page(p) for p in DIST.rglob("*.html")}
    for path, page in pages.items():
        base = urljoin(SITE, path.relative_to(DIST).as_posix())
        for link in page.links:
            url = urljoin(base, link)
            if not url.startswith(SITE):
                if urlsplit(url).netloc != urlsplit(SITE).netloc:
                    continue
                raise ValueError(f"{path}: link outside the project: {link}")
            parts = urlsplit(url[len(SITE):])
            target = DIST / unquote(parts.path)
            if target.is_dir():
                target /= "index.html"
            if not target.is_file() or (
                parts.fragment and target in pages
                and unquote(parts.fragment) not in pages[target].ids
            ):
                raise ValueError(f"{path}: broken link: {link}")

    index = json.loads((DIST / "docs/search/search_index.json").read_text(encoding="utf-8"))
    indexed = {entry["location"].split("#")[0] for entry in index["docs"]}
    for path in (DIST / "docs").rglob("index.html"):
        chapter = path.parent.relative_to(DIST / "docs").as_posix()
        if chapter != "." and chapter + "/" not in indexed:
            raise ValueError(f"Missing search entries for {chapter}")


def main():
    if DIST.exists():
        shutil.rmtree(DIST)
    subprocess.run([sys.executable, "-m", "mkdocs", "build", "--strict"], cwd=ROOT, check=True)
    for name in DEMO:
        shutil.copyfile(ROOT / name, DIST / name)
    # Preserve the original direct Markdown URL for GitHub readers.
    shutil.copyfile(ROOT / "docs/guide.md", DIST / "docs/guide.md")
    validate()
    print("Verified site links, fragments and search index.")


if __name__ == "__main__":
    main()
