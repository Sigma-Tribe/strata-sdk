---
title: "Market replay and trade corrections"
description: "Replay a trade before and after a correction. See how a shift from seven contracts to four changes a candle, and learn how to remove a trade."
---

# Replay and corrections

Continue the [quickstart](quickstart.md) with a correction that arrives one second later. The new revision replaces the original quantity. Move the receipt cursor backward to recover the earlier view.

## One trade, two views

<div id="revision" data-search-exclude>At 5,352.25 the first receipt shows seven contracts. The correction changes the quantity to four.</div>

```ts
const corrected: Put = {
  ...first, rev: '1', lots: '4',
  receiptNs: '1767623401105000000',
}

chart.setData([first, corrected])
chart.seek(first.receiptNs) // 7 contracts
chart.seek()                // 4 contracts
```

## Remove a trade

A correction replaces the entire record. To remove a trade, send a bust at a later revision with only `stream`, `id`, `rev`, `receiptNs` and `op: 'bust'`.

## Keep large histories off the UI thread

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

See [Performance](performance.md) for the difference between finite history and streaming.
