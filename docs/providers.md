---
title: "Market data adapters and subscriptions"
description: "Connect Databento, Kraken, Kalshi or Coinbase data to Strata. See which records each adapter accepts and how to subscribe to normalized trades."
---

# Provider adapters

[Choose a market and unit](markets.md) before you create a stream. Your application owns authentication, transport and reconnection. Keep provider secrets on your server. The SDK accepts decoded records and normalizes them against a contract for one stream.

## Databento · Trades

Futures, equities and options. Supply the flattened trade header, price in billionths and the resolved dataset, publisher, instrument and tick. Sizes use shares or contracts.

## Kraken · Spot trades

Pass each trade with its symbol, timestamp, side, price and quantity. Configure the market's quantity step and deduplicate reconnect overlap.

## Kalshi · Prediction markets

Use the YES price convention, event window and price ladder. Check complementary YES and NO prices before accepting a delivery.

## Coinbase · Level 2

Use `bookDecoder` to apply a snapshot and absolute size updates. A zero removes a level. Restart from a fresh snapshot after a sequence gap.

## Connect normalized trades

Supply the listener for your transport and return a synchronous cleanup function. Forward deliveries in receipt order. The chart and the provider must agree on symbol, stream, tick and unit.

```ts
import {
  StrataChart, createTradeProvider,
  type TradeContract, type TradeListener,
} from '@strata/charts'

export function attach(
  host: HTMLElement,
  contract: TradeContract,
  listen: TradeListener,
) {
  const { symbol, stream, tick, unit } = contract
  const chart = new StrataChart(host, {
    symbol, stream, tick, unit, interval: '1m',
  })
  chart.connect(createTradeProvider(contract, listen))
  return () => chart.destroy()
}
```

For another source, implement `DataProvider.subscribe`. Emit each group of equal receipt times together. Stop forwarding records when the subscription aborts. Use the package's `provider-fixtures.json` to compare synthetic deliveries with expected outputs.
