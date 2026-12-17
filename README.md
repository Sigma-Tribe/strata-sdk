<p align="center">
  <img src="./strata.svg" width="100%" alt="Strata — See inside every candle. A minute of synthetic futures trades expands into sell and buy volume by price.">
</p>

<p align="center">
  <a href="https://sigma-tribe.github.io/strata-sdk/">Interactive demo</a> &nbsp; · &nbsp;
  <a href="https://sigma-tribe.github.io/strata-sdk/docs/">Documentation</a> &nbsp; · &nbsp;
  <a href="./docs/contract.md">Trade contract</a> &nbsp; · &nbsp;
  <a href="./docs/api.md">API reference</a>
</p>

**Strata** is a browser charting SDK for inspecting what happened inside a candlestick. Start with the open, high, low and close. Select a price to see the quantity traded on each side, then trace that quantity back to individual executions.

## What the high leaves out

Each of these one-minute candles opens at 1.00, reaches 1.06 and 0.98, then closes at 1.04.

| Synthetic minute | Units traded at 1.06 | What happened |
| --- | ---: | --- |
| Thin high | 1 | A single unit traded at the high. |
| Buying across levels | 19 | Buy-initiated trades reached six successive price levels. |
| Repeated high | 59 | Three executions at the high carried 18, 20 and 21 units. |

The ordinary candle looks identical in all three cases. In Strata, the blue profile at 1.06 tells them apart. Orange extends left for sell-initiated volume, blue extends right for buy-initiated volume, and a diamond marks an unknown initiator.

## Run the demo

For the standalone demo, open `index.html` directly. To browse the demo and docs together, [build the site](#build-the-site).

Choose **Classic** or **Strata**, select a candle with the arrow keys, then open **Anatomy**. Pick a price to see its trades or a five-second interval to see when the volume arrived.

The demo runs entirely in the browser with invented trades for futures, equities, options, crypto and prediction markets. It needs no provider account or SDK installation.

## Build with Strata

The [quickstart](./docs/quickstart.md) covers the v0.5.0 private preview. The SDK archive is supplied separately. This site includes the guide and a standalone illustration.

- [Read a candle](./docs/reading.md) and distinguish executions from displayed size.
- [Replay a correction](./docs/replay.md) and recover the view before the revision arrived.
- [Connect a provider](./docs/providers.md) using the Databento, Kraken, Kalshi or Coinbase inputs.

## Build the site

Edit chapters in [docs](./docs/) and navigation in [mkdocs.yml](./mkdocs.yml). Use Python 3.12 to build the demo and the Material for MkDocs guide together.

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install --require-hashes --only-binary=:all: -r requirements.txt
python build.py
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open the [local demo](http://127.0.0.1:8080/) or [local docs](http://127.0.0.1:8080/docs/). The Pages workflow checks pull requests and publishes the contents of `dist/` from `main`.
