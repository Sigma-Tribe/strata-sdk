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
