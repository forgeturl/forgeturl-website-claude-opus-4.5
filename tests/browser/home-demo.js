// Run against a production build through wrangler dev. No browser sign-in required.
async (page) => {
  const origin = 'http://127.0.0.1:8787'
  const check = (ok, detail) => { if (!ok) throw new Error(detail) }
  const writes = []
  await page.route('**/*', route => {
    const req = route.request()
    if (req.method() !== 'GET') writes.push([req.method(), new URL(req.url()).pathname])
    return new URL(req.url()).origin === origin ? route.continue() : route.abort()
  })
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto(origin + '/zh/')
    await page.locator('#app[data-v-app] .demo').waitFor()
    const visible = page.locator('.demo a[data-bookmark]:visible')
    const field = page.getByRole('textbox')
    check(await visible.count() === 12, 'Default bookmarks missing')
    await page.getByRole('button', { name: '体验示例' }).click()
    check(await field.evaluate(input => input === document.activeElement), 'Demo must focus search')
    await page.waitForFunction(() => {
      const rect = document.querySelector('.demo input').getBoundingClientRect()
      return rect.top > document.querySelector('.public-header').offsetHeight && rect.bottom < innerHeight
    })
    await field.fill('GITHUB')
    check(await visible.count() === 1, 'Wrong number of matches')
    await field.fill('no-result-here')
    await page.locator('.demo .empty button').click()
    check(await visible.count() === 12, 'Cannot clear an empty search')
    await page.locator('.demo-column h3 button').first().click()
    check(await visible.count() === 8, 'Folder did not close')
    await field.fill('设计灵感')
    check(await visible.count() === 4, 'Hidden folder did not reappear for search')
    await page.getByRole('button', { name: '日常生活' }).click()
    check(await field.inputValue() === '' && await visible.count() === 9, 'Changing boards kept the filter')
    await page.getByRole('button', { name: '技术阅读' }).click()
    await page.getByRole('button', { name: '紧凑视图' }).click()
    await page.locator('.compact a[href="https://react.dev/learn"]').waitFor()
    await page.locator('.hero-actions .cta').first().click()
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    check(await dialog.locator('button.provider').count() === 3, 'Missing login method')
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    await page.locator('a[href="/zh/guides/import-bookmarks"]').click()
    await page.locator('article table').waitFor()
    await page.locator('a[hreflang="en"]').click()
    await page.waitForURL(origin + '/guides/import-bookmarks')
    await page.locator('html[lang=en] article').waitFor()
    await page.locator('aside a[href="/guides/search-bookmarks"]').click()
    await page.waitForURL(origin + '/guides/search-bookmarks')
    check((await page.title()).includes('How to search'), 'Wrong guide title')
    check(await page.locator('link[rel=canonical]').count() === 1, 'Duplicate canonical')
    await page.locator('article .action').click()
    await page.waitForURL(origin + '/#login')
    await dialog.waitFor()
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    check(await page.locator('article').count() === 0, 'Guide persisted on home')
    check(!await page.locator('script[type="application/ld+json"]').innerText().then(t => t.includes('TechArticle')), 'Home retained the guide schema')
    check(await page.evaluate(() => innerWidth >= document.documentElement.scrollWidth), 'Home scrolls horizontally')
  }
  check(writes.length === 0, 'Demo sent a write request')
  return ['desktop and phone', 'switch boards', 'collapse and search', 'empty state', 'compact view', 'login dialog', 'guide languages and metadata', 'read only']
}
