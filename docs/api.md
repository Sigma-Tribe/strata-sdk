---
title: "StrataChart API reference"
description: "Look up StrataChart methods for loading trades, seeking through replay, subscribing to a provider, reading snapshots and releasing a chart."
---

# API reference

Common `StrataChart` operations in v0.5.0. Intervals use whole seconds or minutes, up to one hour. The chart displays UTC.

## `setData(trades, throughNs?)`

Load a finite tape in memory. An optional inclusive receipt cursor limits the first view.

## `seek(throughNs?)`

Move through a synchronous tape. Omit the argument to return to the latest receipt.

## `setDataAsync(trades, options?)` and `seekAsync(throughNs?)`

Load and seek a finite tape in a worker. Await each result before depending on the new view.

## `connect(provider)` and `disconnect()`

Start a bounded trade or candle subscription. Disconnect to stop updates while retaining the view.

## `pause()` and `resume()`

Hold the displayed view while incoming data continues, then follow the latest candle again.

## `snapshot()`

Read immutable bars and the current selection. Use the `onChange` option to update an inspector after a paint.

## `setType(type)` and `setTheme(theme)`

Choose `'candles'` or `'footprint'` and `'light'` or `'grayscale'`.

## `formatPrice(ticks)`

Format integer ticks in the current instrument's price grid.

## `destroy()`

Release workers and subscriptions when the host unmounts.

See [how to mount a chart](quickstart.md#mount-the-chart), [connect a data provider](providers.md#connect-normalized-trades) or [choose a replay method](performance.md).
