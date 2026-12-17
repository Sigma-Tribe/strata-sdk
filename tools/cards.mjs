// Run from the repository root after "mkdocs build". Only the finished PNGs ship.
import { chromium } from 'playwright-core'
import { mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const root = resolve(process.argv[2] || '.')
const docs = resolve(root, 'dist/docs')
const file = (name) => pathToFileURL(resolve(root, name)).href
const titles = new Map([['strata', 'See inside every candle.']])
mkdirSync(resolve(root, 'social'), { recursive: true })

const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, javaScriptEnabled: false })
  for (const name of readdirSync(docs, { recursive: true }).sort()) {
    if (!name.endsWith('index.html')) continue
    const html = readFileSync(resolve(docs, name), 'utf8')
    const title = await page.evaluate(
      (source) => new DOMParser().parseFromString(source, 'text/html').title,
      html,
    )
    titles.set(name === 'index.html' ? 'docs' : name.split('/')[0], title.replace(/ - Strata Docs$/, ''))
  }
  // Render the original chart, including its price labels and synthetic data legend.
  await page.goto(file('index.html'))
  await page.setContent(`<!doctype html><html lang="en"><meta charset="utf-8"><style>
    body { margin: 0; color: #182534; font-family: system-ui, sans-serif; }
    main { height: 640px; display: grid; grid-template-columns: 530px 710px; align-items: center; }
    section { padding: 0 12px 0 58px; }
    header { display: flex; align-items: center; font-size: 24px; font-weight: 720; letter-spacing: .16em; gap: 13px; }
    h1 { margin: 53px 0; line-height: 1.08; letter-spacing: -.04em; text-wrap: balance; font-weight: 680; }
    footer { color: #4a5a69; font-size: 23px; font-weight: 500; }
    figure { width: 710px; height: 480px; margin: 0; overflow: hidden; }
    figure img { display: block; margin-left: -530px; }
  </style><main>
    <section><header><img src="${file('mark.svg')}" width="42">STRATA</header>
      <h1></h1><footer></footer></section>
    <figure><img width="1240" height="480" src="${file('strata.svg')}"></figure>
  </main></html>`)
  for (const [slug, title] of titles) {
    await page.evaluate(
      async ({ title, slug }) => {
        await Promise.all([...document.images].map((img) => img.decode()))
        await document.fonts.ready
        const h = document.querySelector('h1')
        h.textContent = title
        h.style.fontSize = slug === 'strata' ? '72px' : '60px'
        document.querySelector('footer').textContent =
          slug === 'strata' ? 'Charting SDK' : 'SDK documentation'
        while (h.scrollHeight > 273 || h.scrollWidth > h.clientWidth) {
          const next = parseFloat(h.style.fontSize) - 1
          if (next < 42) throw Error('Title too long for preview: ' + title)
          h.style.fontSize = next + 'px'
        }
      },
      { title, slug },
    )
    await page.screenshot({ path: resolve(root, 'social', slug + '.png') })
  }
  console.log('Rendered', titles.size, 'Strata link previews.')
} finally {
  await browser.close()
}
