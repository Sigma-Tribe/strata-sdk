// The earlier guide used section fragments on a single page.
const footprint = document.getElementById('footprint')
if (footprint) {
  const chapters = new Map([
    ['start', 'quickstart'],
    ['reading', 'reading'],
    ['contract', 'contract'],
    ['providers', 'providers'],
    ['replay', 'replay'],
    ['api', 'api'],
  ])
  const openChapter = () => {
    const chapter = chapters.get(location.hash.slice(1))
    if (chapter) location.replace(new URL(chapter + '/', location.href))
  }
  openChapter()
  window.addEventListener('hashchange', openChapter)

  // Five adjacent levels from the synthetic 09:35 ES candle in the demo.
  const levels = [
    ['5,360.50', 51, 25],
    ['5,360.25', 34, 43],
    ['5,360.00', 35, 65],
    ['5,359.75', 34, 55],
    ['5,359.50', 67, 81],
  ]
  const max = Math.max(...levels.flatMap(([, sell, buy]) => [sell, buy]))
  footprint.innerHTML = `
    <div class="sample-caption">ES · 09:35 UTC <span>5 levels · Synthetic</span></div>
    <div class="level labels"><span>Sell</span>Price<span>Buy</span></div>
    <div role="group" aria-label="Select a price"></div>
    <output></output>`
  const list = footprint.querySelector('[role=group]')
  const output = footprint.querySelector('output')
  levels.forEach(([price, sell, buy], index) => {
    const row = document.createElement('button')
    row.className = 'level'
    row.setAttribute('aria-label', `${price}, ${sell} sell, ${buy} buy`)
    row.innerHTML = `
      <span>${sell}<i style="--fraction:${sell / max}"></i></span>
      <b>${price}</b>
      <span><i style="--fraction:${buy / max}"></i>${buy}</span>`
    row.addEventListener('click', () => {
      for (const button of list.children) button.setAttribute('aria-pressed', String(button === row))
      const delta = buy - sell
      output.innerHTML = `<span>Volume <strong>${sell} + ${buy} = ${sell + buy}</strong></span>
        <span>Delta <strong>${delta > 0 ? '+' : ''}${delta}</strong></span>`
    })
    row.setAttribute('aria-pressed', 'false')
    list.append(row)
    if (index === 2) row.click()
  })
}

const revision = document.getElementById('revision')
if (revision) {
  revision.innerHTML = `
    <div class="sample-caption">ES · 5,352.25 <span>Synthetic</span></div>
    <div role="group" aria-label="Receipt cursor">
      <button>First receipt</button><button>Correction</button>
    </div>
    <output></output>`
  const buttons = revision.querySelectorAll('button')
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button))
      revision.querySelector('output').textContent = `Revision ${index} · ${index ? 4 : 7} contracts`
    })
  })
  buttons[0].click()
}
