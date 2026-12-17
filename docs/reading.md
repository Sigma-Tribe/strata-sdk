---
title: "How to read a footprint chart"
description: "Read a footprint candle from wick to price level. Work through buy and sell volume, unknown trade sides and a volume delta of +30."
---

# How to read a footprint chart { #reading-a-candle }

A **footprint chart** shows how much traded at each price inside a candlestick. Start with the shape of the candle, then pick a price and look at the trades that formed it.

## Open, high, low and close

The wick shows the full price range. The body joins the first and last prices in sequence order. It stays hollow on a rise and fills on a fall. A horizontal line marks a flat close.

## Execution profile

Every trade has a buyer and a seller. The two columns tell you which side initiated the trade. A seller who accepts a bid adds volume on the left. A buyer who accepts an offer adds volume on the right.

This breakdown of **order flow** is the candle’s volume profile. Both sides of a candle use the same scale. In the demo the selected candle magnifies both sides by the displayed volume zoom. Compare the printed quantities across candles. A trade counts once, according to the side that took liquidity.

## Unknown side

A diamond marks quantity whose initiator is unknown. Include it in total volume. Keep it separate when computing the difference between buy and sell quantities.

## Volume and delta

In the [interactive ES example](index.md#inspect-a-price), sellers initiated 35 contracts and buyers initiated 65 at 5,360.00. Add the two sides for volume. Subtract sell-initiated volume from buy-initiated volume for **volume delta**.

| Trades at 5,360.00 | Volume | Delta |
| --- | ---: | ---: |
| All sides known | 35 + 65 = 100 | 65 − 35 = +30 |
| Four more contracts with unknown side | 35 + 65 + 4 = 104 | 65 − 35 = +30 |

A delta of +30 means buyers initiated 30 more contracts than sellers at this price. The [market and instrument](markets.md) determine whether you count contracts, shares or another unit.

## Timing

Twelve equal cells divide the candle interval. In a one-minute candle each cell holds five seconds of executed volume. A late correction can change an earlier minute. [Replay a correction](replay.md) to compare the two views.

## Displayed liquidity

Order book updates describe displayed size. A reduction in size alone does not establish that a trade took place.

## Same prices, different trades

Three synthetic minutes share an open of 1.00, a high of 1.06, a low of 0.98 and a close of 1.04. One unit trades at the first high, 19 at the second and 59 at the third. [Compare the profiles](https://sigma-tribe.github.io/strata-sdk/#examples) on a shared horizontal scale.
