---
title: "Build your first footprint chart in TypeScript"
description: "Mount the Strata Charts SDK in a browser, draw a one-minute ES candle from a synthetic trade and verify its price in ticks."
---

# Draw your first chart

The examples use the **v0.5.0 private preview**. If you do not have an archive, [inspect a synthetic candle](index.md#inspect-a-price) directly in your browser.

## Install the archive

Start in a browser project with TypeScript and an ES module bundler. Put the supplied tarball in your project directory, then install it locally.

```sh
npm install --offline ./strata-charts-0.5.0.tgz
```

## Mount the chart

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

## Check the result

ES defaults to a tick of 0.25. This first trade buys seven contracts at 21,409 ticks, or 5,352.25. One trade gives the candle an identical open, high, low and close. Call `chart.destroy()` on unmount.

Continue with the same trade in [Replay and corrections](replay.md).
