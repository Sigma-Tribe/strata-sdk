# Working on the Strata demo and docs

Open `index.html` directly for the standalone demo. It uses synthetic trades and runs in your browser without a provider account or an SDK installation.

Edit the Markdown chapters in [docs](../docs/) and the navigation in [mkdocs.yml](../mkdocs.yml). To preview the demo and docs together, run these commands from the repository root with Python 3.12.

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install --require-hashes --only-binary=:all: -r requirements.txt
python build.py
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open the [local demo](http://127.0.0.1:8080/) or [local docs](http://127.0.0.1:8080/docs/). The [Pages workflow](./workflows/docs.yml) checks pull requests and publishes the contents of `dist/` from `main`.

## Search and social previews

Give each chapter a unique Markdown `title` and `description`. The build reads the rendered HTML to create canonical sitemaps, social tags and structured data. The build fails on conflicting URLs or duplicate metadata.

If you change a title or the chart artwork, regenerate the PNGs in `social/` from the original Strata SVG and rendered chapter titles. Use Node.js 22 and the Python environment above.

```sh
mkdocs build --strict
npm install --no-save --package-lock=false playwright-core@1.66.0
npx playwright-core install chromium
node tools/cards.mjs
python build.py
```

Commit the updated previews with the source changes. The normal build uses the checked-in PNGs and requires no browser.

On the public project's main branch, the workflow compares HTML with the deployed site and notifies IndexNow after deployment. The verification code is dedicated to IndexNow and served as a public proof file under this project. Pull requests and forks skip the notification.
