---
title: "Chart performance and worker replay"
description: "Keep market replay responsive in the browser. Choose between synchronous loads, worker replay and live subscriptions, then compare the results."
---

# Performance

Choose the update path by how data arrives. A historical replay has an end. A subscription keeps receiving new trades while you inspect earlier candles.

## Load a finite history

Use `setData` and `seek` for a small example. When loading a longer history or moving the receipt cursor frequently, use `setDataAsync` and `seekAsync` to run replay in a worker.

1. Keep input records unchanged while the load is pending.
2. Await the result. A canceled or superseded request resolves to `false`. Invalid input rejects the promise.
3. Read `snapshot()` after a successful operation. Skip the update if a newer request has taken its place.

The [worker example](replay.md#keep-large-histories-off-the-ui-thread) loads one trade and its correction, then seeks between the two receipts.

## Follow a stream

Use [a provider subscription](providers.md#connect-normalized-trades) for continuous updates. Forward groups in receipt order and keep records with equal receipt times together. Use `onChange` to refresh an inspector after a paint.

| When you want to… | Call |
| --- | --- |
| Hold the view while updates arrive | `pause()` |
| Return to the latest candle | `resume()` |
| Stop the subscription and keep the current view | `disconnect()` |
| Release the chart and its worker on unmount | `destroy()` |

## Check responsiveness

Test the busiest interval you expect to display, including bursts and corrections. Record time to first paint and delays while dragging the receipt cursor. Compare [snapshots](api.md#snapshot) at the same receipt time across the synchronous and worker paths. Open, high, low, close and volume should agree.
