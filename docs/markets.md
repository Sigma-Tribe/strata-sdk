---
title: "Price ticks and lot sizes across five markets"
description: "Convert quoted prices and quantities to integer ticks and lots for futures, equities, options, crypto and prediction markets with worked examples."
---

# Markets and units

A price level groups trades at the same tick. Before combining records, choose a price grid and a quantity unit for the stream. The same printed quantity can mean shares in one stream and contracts in another.

## Read the demo

The [interactive chart](https://sigma-tribe.github.io/strata-sdk/) uses five synthetic instruments. These grids describe the examples only.

| Market | Symbol | Price step | Quantity |
| --- | --- | ---: | --- |
| Futures | ES | 0.25 | Contracts |
| Equities | ACME | 0.01 | Shares |
| Options | 100 call | 0.05 | Contracts |
| Crypto | BTC/USD | 1.00 | µBTC |
| Prediction | YES | 0.01 | Contracts |

## Convert a price to ticks

Divide the quoted price by the configured step using exact decimal arithmetic. For ES, 5,352.25 divided by 0.25 gives 21,409. Pass `ticks: '21409'` to the [trade contract](contract.md). The chart formats the ticks back into a price.

If the quotient is fractional, check the price scale and instrument definition before accepting the trade. Rounding can move the execution to a different price level.

## Convert a quantity to lots

For the BTC/USD example, one lot represents one millionth of a bitcoin. A quantity of 0.000035 BTC becomes `lots: '35'`. Keep the unit visible next to totals and delta.

## Switch instruments

Use the instrument definition from your [provider](providers.md) for a real feed. Keep streams separate when the instrument, session or grid changes. For options, identify the specific contract. For a prediction market, choose a consistent outcome convention before grouping trades.
