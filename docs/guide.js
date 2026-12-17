const links = [...document.querySelectorAll('aside a')]
const chapters = links.map((link) => document.querySelector(link.hash))
const search = document.querySelector('#search')
function update() {
  const selected =
    chapters.filter((s) => s.getBoundingClientRect().top < window.innerHeight * 0.28).pop() || chapters[0]
  links.forEach((link) => {
    if (link.hash === '#' + selected.id) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}
window.addEventListener('scroll', update, { passive: true })
update()
function filter() {
  const query = search.value.toLowerCase().trim()
  links.forEach((link, i) => (link.hidden = !chapters[i].textContent.toLowerCase().includes(query)))
  const n = links.filter((link) => !link.hidden).length
  document.querySelector('#matches').textContent = query
    ? n
      ? n + (n === 1 ? ' matching section' : ' matching sections')
      : 'No match. Try “trade” or “seek”.'
    : ''
}
search.addEventListener('input', filter)
search.onkeydown = (e) => {
  if (e.key === 'Enter') links.find((link) => !link.hidden)?.click()
}
for (const link of links)
  link.addEventListener('click', () => {
    search.value = ''
    filter()
  })
for (const block of document.querySelectorAll('pre')) {
  const code = block.querySelector('code')
  code.tabIndex = 0
  const top = document.createElement('div')
  top.textContent = block.dataset.lang
  const copy = document.createElement('button')
  copy.textContent = 'Copy'
  copy.setAttribute('aria-live', 'polite')
  let reset
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent)
      copy.textContent = 'Copied'
    } catch {
      const selection = window.getSelection()
      selection.selectAllChildren(code)
      copy.textContent = 'Selected · copy manually'
    }
    clearTimeout(reset)
    reset = setTimeout(() => (copy.textContent = 'Copy'), 2200)
  }
  top.append(copy)
  block.prepend(top)
}
