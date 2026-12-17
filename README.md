<p align="center">
  <img src="./strata.svg" width="100%" alt="Strata — See inside every candle. A minute of synthetic futures trades expands into sell and buy volume by price.">
</p>

<p align="center">
  <a href="https://sigma-tribe.github.io/strata-sdk/">Interactive demo</a> &nbsp; · &nbsp;
  <a href="./docs/guide.md">SDK guide</a> &nbsp; · &nbsp;
  <a href="./docs/guide.md#trade-contract">Trade contract</a> &nbsp; · &nbsp;
  <a href="./docs/guide.md#api-reference">API reference</a>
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

Open `index.html` directly, or run this from the directory containing the page.

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Visit [the local demo](http://127.0.0.1:8080/). Choose **Classic** or **Strata**, select a candle with the arrow keys, then open **Anatomy**. Pick a price to see its trades or a five-second interval to see when the volume arrived.

The demo runs entirely in the browser with invented trades for futures, equities, options, crypto and prediction markets. It needs no provider account or SDK installation.

## Build with Strata

The [quickstart](./docs/guide.md#draw-your-first-chart) covers the v0.5.0 private preview. The SDK archive is supplied separately. This site includes the guide and a standalone illustration.

- [Read a candle](./docs/guide.md#reading-a-candle) and distinguish executions from displayed size.
- [Replay a correction](./docs/guide.md#replay-and-corrections) and recover the view before the revision arrived.
- [Connect a provider](./docs/guide.md#provider-adapters) using the Databento, Kraken, Kalshi or Coinbase inputs.
