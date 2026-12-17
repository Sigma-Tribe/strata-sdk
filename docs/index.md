---
title: "Strata Charts SDK guide"
description: "Explore an interactive footprint chart, read volume at each price and follow a trade from a data feed into a Strata candlestick."
---

# Strata Charts SDK

A Strata footprint chart shows how much traded at each price inside a candle, which side initiated each trade and when it happened.

## Inspect a price

Choose a level in this ES futures candle. Orange shows sell-initiated contracts on the left and blue shows buy-initiated contracts on the right.

<div id="footprint" data-search-exclude>
  <p>At 5,360.00, sellers initiated 35 contracts and buyers initiated 65. That gives 100 contracts of volume and a delta of +30.</p>
</div>

Each execution contributes to one side. The difference between the sides is **delta**. Where the initiating side is unknown, include that quantity in total volume and leave it out of delta.

[Read the candle](reading.md) · [Compare three identical price ranges](https://sigma-tribe.github.io/strata-sdk/#examples)

## Build a chart

**Strata Charts v0.5.0 is a private preview.** The [interactive demo](https://sigma-tribe.github.io/strata-sdk/) runs without a download or data account. The integration examples use a separately supplied SDK archive.

- [Draw your first chart](quickstart.md) with a single synthetic trade.
- [Replay a correction](replay.md) to see why the same minute can show two different quantities.
- [Connect a provider](providers.md) or implement the [trade contract](contract.md) for another feed.

## Look up a method

The [chart API](api.md) covers data loading, live subscriptions, view controls and cleanup. For large histories, start with [worker replay](performance.md).
