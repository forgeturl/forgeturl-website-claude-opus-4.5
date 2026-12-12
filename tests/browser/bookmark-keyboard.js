// Run against local Vite. Block navigation and use the homepage's built-in examples.
async (page) => {
  const origin = 'http://127.0.0.1:3000'
  const check = (ok, message) => { if (!ok) throw new Error(message) }
  await page.route('**/*', route => new URL(route.request().url()).origin === origin
    ? route.continue() : route.abort())
  await page.goto(origin + '/zh/')
  const search = page.getByRole('textbox')
  await search.waitFor()
  const inSearch = () => search.evaluate(el => el === document.activeElement)
  const selected = () => page.evaluate(() => document.activeElement.hostname)
  await page.evaluate(() => {
    document.addEventListener('click', event => {
      const link = event.target.closest('a')
      if (!link) return
      event.preventDefault()
      window.lastBookmark = link.hostname
    })
  })
  await page.keyboard.press('/')
  check(await inSearch(), 'Slash should focus the search field')
  await page.keyboard.press('ArrowDown')
  check(await selected() === 'figma.com', 'Down should focus the first bookmark')
  await page.keyboard.press('ArrowDown')
  check(await selected() === 'dribbble.com', 'Down should advance')
  await page.keyboard.press('ArrowUp')
  check(await selected() === 'figma.com', 'Up should go back')
  await page.keyboard.press('Escape')
  check(await inSearch(), 'Escape from a bookmark should return to search')
  await search.fill('not-a-result')
  await page.keyboard.press('Enter')
  check(await inSearch() && !await page.evaluate(() => window.lastBookmark), 'No result should not navigate')
  await page.keyboard.press('Control+k')
  await page.keyboard.type('github')
  check(await search.inputValue() === 'github', 'Control+K should select the existing query')
  await search.evaluate(el => el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, isComposing: true })))
  check(!await page.evaluate(() => window.lastBookmark), 'IME confirmation should not open a link')
  await page.keyboard.press('Enter')
  check(await page.evaluate(() => window.lastBookmark === 'github.com'), 'Enter should open a single result')
  await search.fill('com')
  await page.keyboard.press('Enter')
  check(await selected() === 'figma.com', 'Enter on multiple results should focus the first option')
  await page.keyboard.press('Meta+k')
  check(await inSearch(), 'Command+K should bring focus back')
  await page.keyboard.press('Escape')
  check(!await search.inputValue(), 'Escape should clear the filter')
  return ['search shortcuts', 'keyboard navigation', 'zero, one and multiple results', 'IME confirmation']
}
