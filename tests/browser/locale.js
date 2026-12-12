// Local build on Wrangler, no real account or network calls.
async (page) => {
  const base = 'http://127.0.0.1:8787'
  const assert = (value, reason) => { if (!value) throw new Error(reason) }
  await page.route('**/*', route => new URL(route.request().url()).origin === base ? route.continue() : route.abort())
  await page.goto(base + '/robots.txt')
  await page.evaluate(() => localStorage.clear())
  const waitLanguage = async code => {
    await page.waitForSelector('html[lang="' + code + '"] #app[data-v-app]')
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Horizontal overflow ' + code)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base + '/?ref=example#guides')
  await page.waitForURL(base + '/zh/?ref=example#guides')
  await waitLanguage('zh-CN')
  assert(await page.evaluate(() => localStorage.getItem('locale') === null), 'Auto selection overwrote preference')
  await page.locator('.header-actions button[aria-label]').last().click()
  await page.locator('.site-popover a[href="/zh/changelog"]').click()
  await page.waitForURL(base + '/zh/changelog')
  await page.locator('article').first().getByText('用一个链接分享你的社交账号').waitFor()
  for (const topic of ['privacy', 'terms', 'changelog']) {
    await page.locator('footer a[href="/zh/' + topic + '"]').click()
    await page.waitForURL(base + '/zh/' + topic)
    await page.reload()
    await waitLanguage('zh-CN')
    assert((await page.locator('main').innerText()).match(/[一-龥]{4}/), 'Untranslated ' + topic)
    assert(await page.locator('link[rel=canonical]').getAttribute('href') === 'https://forgeturl.com/zh/' + topic, 'Wrong canonical')
  }
  await page.locator('button[title="简体中文"]').click()
  await page.getByRole('button', { name: 'English' }).click()
  await page.waitForURL(base + '/changelog')
  await page.reload()
  await waitLanguage('en')
  await page.goto(base)
  await waitLanguage('en')
  await page.locator('.faq a[hreflang="zh-CN"]').click()
  await page.waitForURL(base + '/zh/')
  await page.locator('.nav-login').click()
  await page.locator('#login a[href="/zh/terms"]').waitFor()
  await page.locator('#login a[href="/zh/privacy"]').click()
  await page.waitForURL(base + '/zh/privacy')
  await page.locator('main .back').click()
  await page.waitForURL(base + '/zh/')
  await page.locator('.faq a[hreflang="en"]').click()
  await page.waitForURL(base + '/')
  await page.reload()
  await waitLanguage('en')
  await page.goto(base + '/zh/#guides')
  await waitLanguage('zh-CN')
  assert(await page.evaluate(() => localStorage.getItem('locale')) === 'en', 'Explicit link overwrote manual choice')
  for (const [language, code] of [['zh-HK','zh-TW'], ['ja-JP','ja'], ['pt-BR','pt'], ['fr-FR','fr'], ['de-DE','de'], ['es-ES','es'], ['ko-KR','en']]) {
    const other = await page.context().browser().newPage({ locale: language, viewport: { width: 390, height: 844 } })
    try {
      await other.route('**/*', route => new URL(route.request().url()).origin === base ? route.continue() : route.abort())
      await other.goto(base)
      await other.waitForSelector('html[lang="' + code + '"] #app[data-v-app]', { timeout: 6500 })
      await other.locator('footer a[href*="/changelog"]').click()
      await other.waitForSelector('html[lang="' + code + '"] article h2', { timeout: 6500 })
      const title = await other.locator('article h2').first().innerText()
      assert(title.startsWith('Share your') === (code === 'en'), 'Wrong changelog ' + code)
      await other.reload()
      await other.waitForSelector('html[lang="' + code + '"] #app[data-v-app] article h2', { timeout: 6500 })
    } finally { await other.context().close() }
  }
  return ['browser languages', 'saved override', 'mobile menu', 'login links', 'footer', 'local changelog', 'reload', 'hash and query']
}
