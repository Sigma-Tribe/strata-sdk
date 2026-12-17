// A self-contained illustration using small, invented integer quantities.
// No SDK runtime, market connection or credentials are needed for this page.
;(() => {
  const $ = (selector) => document.querySelector(selector)
  const all = (selector) => [...document.querySelectorAll(selector)]
  const ink = '#182534',
    sub = '#4a5a69',
    sell = '#bd540d',
    buy = '#185a9a'
  const axis = '#dce4ea'
  const markets = [
    ['ES', 535600, 25, 'contracts'],
    ['ACME', 18450, 1, 'shares'],
    ['100 call', 230, 5, 'contracts'],
    ['BTC/USD', 9280000, 100, 'µBTC'],
    ['YES', 37, 1, 'contracts'],
  ]
  // Each row supplies the four boundaries of one illustrative minute.
  const bounds = [
    [2, 8, 0, 6],
    [6, 10, 4, 8],
    [8, 9, 1, 3],
    [3, 11, 2, 9],
    [9, 12, 6, 8],
    [8, 18, 7, 16],
    [16, 20, 13, 18],
    [18, 19, 11, 14],
    [14, 20, 13, 19],
    [19, 22, 16, 20],
  ]
  const pad = (n) => String(n).padStart(2, '0')
  const time = (i) => '09:' + pad(i + 30)
  const price = (level) => {
    const cents = markets[market][1] + level * markets[market][2]
    return Math.floor(cents / 100).toLocaleString('en-US') + '.' + pad(cents % 100)
  }
  const fmt = (n) => n.toLocaleString('en-US')
  const rect = (x, y, w, h, color, extra = '') =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" fill="' +
    color +
    '" ' +
    extra +
    '/>'
  const text = (x, y, word, size = 12, color = sub, anchor = 'middle', extra = '') =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" dominant-baseline="central" text-anchor="' +
    anchor +
    '" font-size="' +
    size +
    '" fill="' +
    color +
    '" ' +
    extra +
    '>' +
    word +
    '</text>'
  const svg = (w, h, inside) =>
    '<svg viewBox="0 0 ' +
    w +
    ' ' +
    h +
    '" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
    inside +
    '</svg>'

  function minutes(market) {
    return bounds.map(([open, high, low, close], i) => {
      // Walk between the endpoints, trading on both sides of each price.
      const prints = []
      let seed = 37 + market * 389 + i * 77
      const next = (limit) => (seed = (seed * 16807) % 2147483647) % limit
      const add = (level, side, size) => prints.push({ level, side, size })
      add(open, 'sell', next(9) + 2)
      const up = close > open
      for (let level = low; level <= high; level++) {
        const distance = Math.abs((level - low) / (high - low) - 0.55)
        const max = 84 - Math.round(distance * 78)
        const heavy = (up ? level >= open : level > close) !== (next(6) === 0)
        const left = 4 + next(max) + (!heavy ? 28 : 0)
        const right = 4 + next(max) + (heavy ? 33 : 0)
        add(level, 'sell', left)
        add(level, 'buy', right)
      }
      add(close, 'buy', next(9) + 1)
      prints.forEach((trade, k) => (trade.second = Math.floor((k * 59) / (prints.length - 1))))
      const levels = []
      for (let j = high; j >= low; j--) {
        const trades = prints.filter((t) => t.level === j)
        const volume = (side) => trades.reduce((count, t) => count + (t.side === side ? t.size : 0), 0)
        levels.push({ level: j, sell: volume('sell'), buy: volume('buy'), trades })
      }
      return { open, high, low, close, levels, prints, total: prints.reduce((n, t) => n + t.size, 0) }
    })
  }
  let market = 0,
    bars = minutes(market),
    current = 5,
    classic = false,
    timer = null,
    reviewing = false
  const plot = $('#plot')
  function silhouette(x, y, bar, width) {
    const a = y(bar.open),
      b = y(bar.close)
    return (
      rect(x - 1, y(bar.high), 2, y(bar.low) - y(bar.high), ink) +
      rect(
        x - width / 2,
        Math.min(a, b),
        width,
        Math.max(1, Math.abs(a - b)),
        a > b ? 'white' : ink,
        'stroke="' + ink + '" stroke-width="1.8"',
      )
    )
  }
  function renderChart() {
    const w = plot.clientWidth,
      h = plot.clientHeight
    if (!w || !h) return
    const narrow = w < 540,
      font = narrow ? 11 : 12,
      axisWidth = price(22).length * (narrow ? 6.8 : 7.5) + 13
    const width = w - axisWidth,
      count = w < 380 ? 5 : narrow ? 7 : 10
    const offset = Math.max(0, Math.min(current - Math.floor(count / 2), 10 - count))
    const base = h - 37,
      step = (base - 14) / 23
    const y = (level) => Math.round(base - (level + 0.5) * step)
    const focus = w < 380 ? 122 : narrow ? 139 : 161
    const rest = (width - focus) / (count - 1)
    const smallBody = Math.max(4, Math.min(9, rest * 0.18))
    const largeBody = Math.min(focus * 0.086, 14)
    const normalWidth = Math.max(2, (rest - smallBody) / 2 - 5)
    const spaceForZoom = (focus - largeBody) / 2 - 3 - font * 2.45
    // The printed factor is also the factor applied to every selected bar.
    const zoom = Math.floor((10 * spaceForZoom) / normalWidth) / 10
    const max = 130 // Fixed scale across minutes, including when future trades are hidden.
    const active = bars[current]
    let grid = '',
      series = '',
      ticks = '',
      x = 0
    for (let level = 0; level <= 22; level += 4) {
      if (level !== active.close) grid += rect(0, y(level), width, 1, axis)
      if (Math.abs(level - active.close) > 1) ticks += text(w - 4, y(level), price(level), font, sub, 'end')
    }
    for (let i = offset; i < offset + count; i++) {
      const selected = i === current,
        bar = bars[i]
      const space = selected ? focus : rest
      const center = Math.round(x + space / 2)
      grid += rect(center, 2, 1, base - 1, '#ecf1f5')
      if (selected) {
        grid += rect(x + 1, 0, space - 2, base + 3, '#e9f0f6', 'opacity=".67"')
        grid +=
          '<path d="M0 ' +
          y(active.close) +
          'H' +
          x +
          'M' +
          (x + space) +
          ' ' +
          y(active.close) +
          'H' +
          width +
          '" stroke="#647587" stroke-dasharray="3 4"/>'
      }
      const bw = selected ? largeBody : smallBody
      let shapes = ''
      const gap = bw / 2 + (selected ? 3 : 2)
      const side = selected ? normalWidth * zoom : normalWidth
      if (selected && !classic) {
        const labelY = y(bar.high) > 43 ? y(bar.high) - 24 : y(bar.low) + 26
        shapes += rect(center - 58, labelY - 9, 116, 18, '#eff5f9')
        shapes += text(
          center,
          labelY,
          'Volume zoom ' + zoom.toFixed(1) + '×',
          11,
          ink,
          'middle',
          'class="zoom-label"',
        )
      }
      for (const row of bar.levels) {
        const by = y(row.level) - step * 0.39
        const left = (side * row.sell) / max,
          right = (side * row.buy) / max
        shapes += rect(center - gap - left, by, left, step * 0.78, sell, 'class="side sold"')
        shapes += rect(center + gap, by, right, step * 0.78, buy, 'class="side bought"')
        if (selected && !classic) {
          const digits = Math.max(11, Math.min(font, Math.floor(step * 0.9)))
          shapes += text(x + space * 0.02 + font * 1.85, y(row.level), row.sell, digits, '#943e00', 'end')
          shapes += text(x + space * 0.98 - font * 1.85, y(row.level), row.buy, digits, buy, 'start')
        }
      }
      shapes += silhouette(center, y, bar, bw)
      const showTime =
        selected ||
        (Math.abs(i - current) > 0 && (rest > 47 || i % 2 === 0) && (rest > 32 || Math.abs(i - current) > 1))
      if (showTime) {
        if (selected) ticks += rect(center - 25, h - 27, 50, 23, ink, 'rx="3"')
        ticks += text(center, h - 16, time(i), font, selected ? '#fff' : sub)
      }
      if (!reviewing || i <= current)
        series +=
          '<g class="target" data-index="' +
          i +
          '">' +
          rect(x, 0, space, h, '#dce5ed', 'opacity="0" class="wash"') +
          shapes +
          '</g>'
      x += space
    }
    ticks +=
      rect(width, y(active.close) - 11, axisWidth, 22, ink, 'rx="3"') +
      text(w - 4, y(active.close), price(active.close), font, 'white', 'end')
    plot.innerHTML = svg(w, h, grid + series + ticks)
    plot.classList.toggle('classic', classic)
    plot.setAttribute('aria-valuenow', current)
    plot.setAttribute(
      'aria-valuetext',
      markets[market][0] +
        ' ' +
        time(current) +
        ' UTC, open ' +
        price(active.open) +
        ', high ' +
        price(active.high) +
        ', low ' +
        price(active.low) +
        ', close ' +
        price(active.close) +
        ', ' +
        active.total +
        ' ' +
        markets[market][3],
    )
    $('#symbol').textContent = markets[market][0]
    $('#key').innerHTML = classic
      ? '<span>Hollow rise · Filled fall</span>'
      : '<span class="sell">Sell-initiated</span><span class="buy">Buy-initiated</span>'
  }

  function showRows(rows, index) {
    function pick(i) {
      all('#detail button').forEach((b, j) => b.setAttribute('aria-pressed', i === j))
      const row = rows[i]
      $('#receipts').innerHTML =
        '<strong>' +
        row.label +
        ' · ' +
        fmt(row.trades.reduce((s, t) => s + t.size, 0)) +
        ' ' +
        markets[market][3] +
        '</strong>' +
        row.trades
          .map(
            (t) =>
              '<p><span>' +
              time(current) +
              ':' +
              pad(t.second) +
              '</span><span>' +
              price(t.level) +
              '</span><span>' +
              (t.side === 'buy' ? 'Buy' : 'Sell') +
              ' × ' +
              t.size +
              '</span></p>',
          )
          .join('')
    }
    all('#detail button').forEach((b, i) => (b.onclick = () => pick(i)))
    pick(index)
  }
  function renderDetail() {
    const b = bars[current]
    const mode = $('#chapters [open]')?.dataset.layer || 'volume'
    $('#prev').disabled = current === 0
    $('#next').disabled = current === 9
    $('#selected').textContent = markets[market][0] + ' · ' + time(current) + ' UTC'
    $('#total').textContent = fmt(b.total) + ' ' + markets[market][3]
    if (mode === 'price') {
      const y = (v) => 18 + ((b.high - v) * 190) / (b.high - b.low)
      $('#detail').innerHTML =
        '<div class="prices">' +
        svg(90, 226, silhouette(45, y, b, 19)) +
        '<dl>' +
        ['Open', 'High', 'Low', 'Close']
          .map((k) => '<dt>' + k + '</dt><dd>' + price(b[k.toLowerCase()]) + '</dd>')
          .join('') +
        '</dl></div>'
      $('#receipts').innerHTML =
        '<strong>' +
        b.prints.length +
        ' trades · ' +
        (b.open < b.close ? 'Rising' : 'Falling') +
        ' candle</strong><p>First trade at ' +
        time(current) +
        ':00, last at ' +
        time(current) +
        ':59 UTC.</p>'
    } else if (mode === 'time') {
      const groups = Array.from({ length: 12 }, (_, i) => {
        const trades = b.prints.filter((t) => Math.floor(t.second / 5) === i)
        return {
          label: pad(i * 5) + '–' + pad(i * 5 + 4) + ' s',
          trades,
          volume: trades.reduce((s, t) => s + t.size, 0),
        }
      })
      const max = Math.max(...groups.map((g) => g.volume))
      $('#detail').innerHTML =
        '<div class="pulse">' +
        groups
          .map(
            (g, i) =>
              '<button aria-label="' +
              g.label +
              ', ' +
              g.volume +
              ' ' +
              markets[market][3] +
              '"><i style="height:' +
              (g.volume / max) * 84 +
              '%;opacity:' +
              (0.28 + (0.72 * g.volume) / max) +
              '"></i>' +
              pad(i * 5) +
              '</button>',
          )
          .join('') +
        '</div>'
      showRows(
        groups,
        groups.findIndex((g) => g.volume === max),
      )
    } else {
      const max = Math.max(...b.levels.flatMap((l) => [l.sell, l.buy]))
      const value = (n) => '<span><i style="width:' + (n / max) * 72 + '%"></i>' + n + '</span>'
      $('#detail').innerHTML =
        '<div class="profile"><div class="headers"><span>Sell</span><span>Price</span><span>Buy</span></div>' +
        b.levels
          .map(
            (l) =>
              '<button aria-label="' +
              price(l.level) +
              ', sell ' +
              l.sell +
              ', buy ' +
              l.buy +
              '">' +
              value(l.sell) +
              '<b>' +
              price(l.level) +
              '</b>' +
              value(l.buy) +
              '</button>',
          )
          .join('') +
        '</div>'
      showRows(
        b.levels.map((l) => ({ ...l, label: price(l.level) })),
        b.high - b.close,
      )
    }
  }
  function choose(i) {
    current = Math.max(0, Math.min(9, i))
    renderChart()
    renderDetail()
  }
  function stop(hold = false) {
    clearInterval(timer)
    timer = null
    reviewing = hold === true && current < 9
    $('#replay span').textContent = reviewing ? 'Resume' : 'Replay'
    $('#replay path').setAttribute('d', 'M4 5v6h6M4 11a8 8 0 1 1 2 7')
  }
  $('#prev').onclick = () => {
    stop()
    choose(current - 1)
  }
  $('#next').onclick = () => {
    stop()
    choose(current + 1)
  }
  $('#replay').onclick = () => {
    if (timer) return stop(true)
    const start = reviewing ? current : 0
    reviewing = true
    choose(start)
    $('#replay span').textContent = 'Pause'
    $('#replay path').setAttribute('d', 'M8 5v14m8-14v14')
    timer = setInterval(() => {
      choose(current + 1)
      if (current === 9) stop()
    }, 950)
  }
  plot.onclick = (e) => {
    const g = e.target.closest('[data-index]')
    if (g) {
      stop()
      choose(Number(g.dataset.index))
    }
  }
  plot.onkeydown = (e) => {
    const next = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      ArrowDown: current - 1,
      ArrowUp: current + 1,
      Home: 0,
      End: 9,
    }[e.key]
    if (next !== undefined) {
      e.preventDefault()
      stop()
      choose(next)
    }
  }
  all('[data-mode]').forEach(
    (button) =>
      (button.onclick = () => {
        classic = button.dataset.mode === 'classic'
        all('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', b === button))
        renderChart()
      }),
  )
  all('[data-market]').forEach(
    (button, i) =>
      (button.onclick = () => {
        stop()
        market = i
        bars = minutes(i)
        all('[data-market]').forEach((b) => b.setAttribute('aria-pressed', b === button))
        choose(current)
      }),
  )
  all('#chapters details').forEach((panel) => {
    panel.querySelector('summary').onclick = (e) => {
      e.preventDefault()
      pause()
      all('#chapters details').forEach((p) => (p.open = p === panel))
      renderDetail()
    }
  })
  function pause() {
    if (timer) stop(true)
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })
  $('#anatomy').addEventListener('focusin', pause)
  $('#anatomy').addEventListener('pointerdown', pause)
  new ResizeObserver(renderChart).observe(plot)
  choose(5)

  // Three invented minutes share one OHLC outline and one horizontal scale.
  const examples = [
    ['1 unit at the high', 'A single unit reached 1.06 before the price moved lower.', [0, 0, 0, 6, 0, 1]],
    [
      '19 units at the high',
      'Buyers initiated trades at six successive price levels.',
      [18, 20, 22, 29, 24, 19],
    ],
    ['59 units at the high', 'Three trades at 1.06 carried 18, 20 and 21 units.', [0, 0, 0, 6, 0, 59]],
  ]
  $('#comparison').innerHTML = examples
    .map(([title, copy, volumes]) => {
      const y = (p) => 25 + (106 - p) * 22
      let shape = ''
      for (let p = 98; p <= 106; p++) {
        const n = volumes[p - 101] || 0
        shape += rect(32, y(p), 236, 1, '#dbe1e5')
        if (n) shape += rect(129, y(p) - 7, n * 2, 14, buy) + text(136 + n * 2, y(p), n, 13, buy, 'start')
      }
      shape += rect(99, y(98) - 7, 12, 14, sell) + text(92, y(98), '6', 13, sell, 'end')
      shape += silhouette(120, y, { open: 100, close: 104, high: 106, low: 98 }, 11)
      shape += '<path d="M120 150l7 7-7 7-7-7z" fill="#4a5a69"/>' + text(106, 157, '4', 13, sub, 'end')
      for (const p of [98, 100, 104, 106]) shape += text(2, y(p), (p / 100).toFixed(2), 12, sub, 'start')
      return (
        '<figure>' +
        svg(278, 226, shape) +
        '<figcaption><h3>' +
        title +
        '</h3><p>' +
        copy +
        '</p></figcaption></figure>'
      )
    })
    .join('')
})()
