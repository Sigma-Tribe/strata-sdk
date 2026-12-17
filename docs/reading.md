# Reading a candle

The wick shows the full price range. The body joins the first and last prices in sequence order. It stays hollow on a rise and fills on a fall. A horizontal line marks a flat close.

## Execution profile

At a given price, read sell-initiated quantity on the left and buy-initiated quantity on the right. Both sides of a candle use the same scale. In the demo the selected candle magnifies both sides by the displayed volume zoom. Compare the printed quantities across candles. A trade counts once, according to the side that took liquidity.

## Unknown side

A diamond marks quantity whose initiator is unknown. Include it in total volume. Keep it separate when computing the difference between buy and sell quantities.

## Volume and delta

At a price with 35 sell-initiated and 65 buy-initiated contracts, total volume is 100 and delta is +30. If another four contracts have unknown side, total volume becomes 104. Delta stays at +30.

## Timing

Twelve equal cells divide the candle interval. In a one-minute candle each cell holds five seconds of executed volume.

## Displayed liquidity

Order book updates describe displayed size. A reduction in size alone does not establish that a trade took place.

## Same prices, different trades

Three synthetic minutes share an open of 1.00, a high of 1.06, a low of 0.98 and a close of 1.04. One unit trades at the first high, 19 at the second and 59 at the third. [Compare the profiles](https://sigma-tribe.github.io/strata-sdk/#examples) on a shared horizontal scale.
