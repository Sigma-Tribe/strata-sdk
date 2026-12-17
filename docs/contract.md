---
title: "Trade data format and timestamps"
description: "Map trades to the Strata data contract. Keep ticks and lots exact, distinguish event time from receipt time and track revisions by trade ID."
---

# Trade contract

Keep exact integers as decimal strings, including prices in ticks, quantities in lots and Unix nanosecond timestamps. Converting a rounded JavaScript number back to a string cannot recover lost digits.

## `stream` and `id`

A stream identifies one instrument, session and price grid. Each execution needs an ID that stays the same across corrections.

## `seq` and `rev`

Sequence determines the first and last active trade within a candle. Start at revision zero and increase the revision when changing a trade.

## `ticks` and `lots`

Multiply signed ticks by the configured tick size for the price. Lots are positive integers in the configured unit. Supply a decimal tick for instruments other than ES and NQ.

## `side`, `rawSide` and `source`

Keep the provider's original code and identify its provenance. For an unclassified trade use `side: 'unknown'`, `rawSide: null` and `source: 'unknown'`.

## `eventNs` and `receiptNs`

Event time determines the candle. Receipt time determines when it enters the replay. Event time must be at or before receipt.

## Revisions and removals

A correction reuses the ID and supplies a complete replacement at a higher revision. To remove a trade, submit a [bust](replay.md#remove-a-trade) with its receipt time.
