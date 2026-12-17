"""Tell IndexNow about changes to public Strata pages after deployment."""

import json
import os
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET

from discovery import NAMESPACE, SITE

DIST = Path("dist")


def read_public(url):
    try:
        with urlopen(url, timeout=10) as response:
            return response.read()
    except HTTPError as error:
        if error.code == 404:
            return None
        raise


def project_page(url):
    return url.startswith(SITE) and re.fullmatch(
        r"(?:docs/(?:[a-z0-9-]+/)?)?", url[len(SITE) :]
    )


def changed_pages():
    urls = {
        SITE + p.relative_to(DIST).as_posix().removesuffix("index.html")
        for p in DIST.rglob("index.html")
    }
    urls = sorted(urls)
    old = read_public(SITE + "sitemap.xml")
    removed = set()
    if old:
        previous = {loc.text for loc in ET.fromstring(old).iter(f"{{{NAMESPACE}}}loc")}
        removed = {url for url in previous.difference(urls) if project_page(url)}

    def changed(url):
        path = DIST / url.removeprefix(SITE) / "index.html"
        return read_public(url) != path.read_bytes()

    with ThreadPoolExecutor(max_workers=4) as pool:
        return sorted(
            removed
            | {url for url, differs in zip(urls, pool.map(changed, urls)) if differs}
        )


def prepare(key):
    # The project-scoped public proof file belongs only in the Pages artifact.
    (DIST / f"{key}.txt").write_text(key, encoding="ascii")
    changed = changed_pages()
    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as output:
        print("changed=" + json.dumps(changed), file=output)
    print(f"{len(changed)} changed pages for IndexNow.")


def notify(key, urls):
    if not urls:
        return
    if not all(project_page(url) for url in urls):
        raise ValueError("Only public Strata pages may be submitted")
    location = f"{SITE}{key}.txt"
    for delay in (0, 5, 15, 30):
        time.sleep(delay)
        if read_public(location) == key.encode("ascii"):
            break
    else:
        raise ValueError("The deployed IndexNow proof file is unavailable")
    payload = {
        "host": urlsplit(SITE).hostname,
        "key": key,
        "keyLocation": location,
        "urlList": urls,
    }
    request = Request(
        "https://api.indexnow.org/indexnow",
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json; charset=utf-8"},
    )
    with urlopen(request, timeout=20) as response:
        print(f"IndexNow returned HTTP {response.status} for {len(urls)} URLs.")


if __name__ == "__main__":
    key = os.environ.get("STRATA_INDEXNOW_KEY")
    if not key:
        sys.exit("IndexNow verification is not configured")
    if not re.fullmatch("[a-f0-9]{32}", key):
        sys.exit("Invalid IndexNow verification format")
    try:
        if sys.argv[1] == "prepare":
            prepare(key)
        else:
            notify(key, json.loads(os.environ["CHANGED_PAGES"]))
    except HTTPError as error:
        sys.exit(f"IndexNow notification failed with HTTP {error.code}")
    except (URLError, TimeoutError):
        sys.exit("IndexNow network request failed")
