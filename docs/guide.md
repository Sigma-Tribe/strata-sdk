# Strata Charts SDK

Render a candlestick, inspect its trades and replay what was known at a particular moment.

Private preview · v0.5.0 The examples below use the chart archive supplied with the SDK. You can explore synthetic data without installing anything.

## Draw your first chart

Start in a browser project with TypeScript and an ES module bundler. Put the supplied tarball in your project directory, then install it locally.

```sh
npm install --offline ./strata-charts-0.5.0.tgz
```

Give the container a height. Create the chart after the element mounts.

```html
<div id="chart" style="height: 420px"></div>
```

```ts
import { StrataChart, type Put } from '@strata/charts'

const chart = new StrataChart('#chart', {
  symbol: 'ES',
  interval: '1m',
  type: 'footprint',
})

const first: Put = {
  stream: 'ES', op: 'put', id: 'example-1',
  rev: '0', seq: '1', ticks: '21409', lots: '7',
  eventNs: '1767623400100000000',
  receiptNs: '1767623400105000000',
  side: 'buy', rawSide: 'B', source: 'native',
}

chart.setData([first])
console.log(chart.formatPrice(first.ticks)) // 5,352.25
```

ES defaults to a tick of 0.25. This first trade buys seven contracts at 21,409 ticks, or 5,352.25. One trade gives the candle an identical open, high, low and close. Call `chart.destroy()` on unmount.

## Reading a candle

The wick shows the full price range. The body joins the first and last prices in sequence order. It stays hollow on a rise and fills on a fall. A horizontal line marks a flat close.

**Execution profile**

At a given price, read sell-initiated quantity on the left and buy-initiated quantity on the right. Both sides use the same scale. A trade counts once, according to the side that took liquidity.

**Unknown side**

A diamond marks quantity whose initiator is unknown. Include it in total volume. Keep it separate when computing the difference between buy and sell quantities.

**Timing**

Twelve equal cells divide the candle interval. In a one-minute candle each cell holds five seconds of executed volume.

**Displayed liquidity**

Order book updates describe displayed size. A reduction in size alone does not establish that a trade took place.

## Trade contract

Keep exact integers as decimal strings, including prices in ticks, quantities in lots and Unix nanosecond timestamps. Converting a rounded JavaScript number back to a string cannot recover lost digits.

**`stream` and `id`**

A stream identifies one instrument, session and price grid. Each execution needs an ID that stays the same across corrections.

**`seq` and `rev`**

Sequence determines the first and last active trade within a candle. Start at revision zero and increase the revision when changing a trade.

**`ticks` and `lots`**

Multiply signed ticks by the configured tick size for the price. Lots are positive integers in the configured unit. Supply a decimal tick for instruments other than ES and NQ.

**`side`, `rawSide` and `source`**

Keep the provider's original code and identify its provenance. For an unclassified trade use `side: 'unknown'`, `rawSide: null` and `source: 'unknown'`.

**`eventNs` and `receiptNs`**

Event time determines the candle. Receipt time determines when it enters the replay. Event time must be at or before receipt.

## Replay and corrections

Continue the quickstart with a correction that arrives one second later. The new revision replaces the original quantity. Move the receipt cursor backward to recover the earlier view.

```ts
const corrected: Put = {
  ...first, rev: '1', lots: '4',
  receiptNs: '1767623401105000000',
}

chart.setData([first, corrected])
chart.seek(first.receiptNs) // 7 contracts
chart.seek()                // 4 contracts
```

A correction replaces the entire record. To remove a trade, send a later revision with only `stream`, `id`, `rev`, `receiptNs` and `op: 'bust'`.

### Keep large histories off the UI thread

Use the worker for a finite history. Keep the input array and records unchanged until loading settles. A superseded or canceled request resolves to `false`. Invalid input rejects the promise.

```ts
async function replayHistory() {
  const loaded = await chart.setDataAsync([first, corrected])
  if (loaded) {
    await chart.seekAsync(first.receiptNs)
    await chart.seekAsync()
  }
}
```

## Provider adapters

Your application owns authentication, transport and reconnection. Keep provider secrets on your server. The SDK accepts decoded records and normalizes them against a contract for one stream.

**Databento · Trades**

Futures, equities and options. Supply the flattened trade header, price in billionths and the resolved dataset, publisher, instrument and tick. Sizes use shares or contracts.

**Kraken · Spot trades**

Pass each trade with its symbol, timestamp, side, price and quantity. Configure the market's quantity step and deduplicate reconnect overlap.

**Kalshi · Prediction markets**

Use the YES price convention, event window and price ladder. Check complementary YES and NO prices before accepting a delivery.

**Coinbase · Level 2**

Use `bookDecoder` to apply a snapshot and absolute size updates. A zero removes a level. Restart from a fresh snapshot after a sequence gap.

### Connect normalized trades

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

## API reference

Common `StrataChart` operations in v0.5.0. Intervals use whole seconds or minutes, up to one hour. The chart displays UTC.

**`setData(trades, throughNs?)`**

Load a finite tape in memory. An optional inclusive receipt cursor limits the first view.

**`seek(throughNs?)`**

Move through a synchronous tape. Omit the argument to return to the latest receipt.

**`setDataAsync(trades, options?)` and `seekAsync(throughNs?)`**

Load and seek a finite tape in a worker. Await each result before depending on the new view.

**`connect(provider)` and `disconnect()`**

Start a bounded trade or candle subscription. Disconnect to stop updates while retaining the view.

**`pause()` and `resume()`**

Hold the displayed view while incoming data continues, then follow the latest candle again.

**`snapshot()`**

Read immutable bars and the current selection. Use the `onChange` option to update an inspector after a paint.

**`setType(type)` and `setTheme(theme)`**

Choose `'candles'` or `'footprint'` and `'light'` or `'grayscale'`.

**`formatPrice(ticks)`**

Format integer ticks in the current instrument's price grid.

**`destroy()`**

Release workers and subscriptions when the host unmounts.
