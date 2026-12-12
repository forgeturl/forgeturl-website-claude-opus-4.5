// Run against the built public pages on Wrangler. Keep session fixtures in the browser.
async (page) => {
  const base = 'http://127.0.0.1:8787'
  const check = (ok, message) => { if (!ok) throw new Error(message) }
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.pathname === '/space/getUserInfo') return route.fulfill({ json: { code: 1, data: { uid: 42, username: 'fixture' } } })
    return url.origin === base && route.request().method() === 'GET' ? route.continue() : route.abort()
  })
  const header = page.locator('#app[data-v-app] .public-header')
  const go = async path => {
    await page.goto(base + path, { waitUntil: 'domcontentloaded' })
    await header.waitFor()
    await page.evaluate(() => document.fonts.ready)
  }
  const layout = () => header.evaluate(el => JSON.stringify(
    [...el.querySelectorAll('a,button')].filter(node => node.offsetWidth).map(node => {
      const rect = node.getBoundingClientRect()
      return [node.innerText, node.title, node.getAttribute('href'), rect.x, rect.width, rect.height]
    })
  ))
  const expectLogin = async () => {
    const previous = page.url()
    await header.getByRole('button', { name: '登录', exact: true }).click()
    await page.locator('#login').waitFor()
    check(await page.locator('#login .provider').count() === 3, 'Missing sign-in methods')
    await page.keyboard.press('Escape')
    await page.locator('#login').waitFor({ state: 'hidden' })
    check(page.url() === previous, 'Opening the login dialog changed the page')
  }
  await page.setViewportSize({ width: 1250, height: 800 })
  await go('/zh/')
  const reference = await layout()
  for (const path of ['/zh/changelog', '/zh/guides/import-bookmarks', '/zh/privacy', '/zh/terms']) {
    await go(path)
    check(await layout() === reference, 'Navigation moved on ' + path)
    await expectLogin()
  }
  await header.locator('.public-links a[href="/zh/changelog"]').click()
  await page.waitForURL(base + '/zh/changelog')
  await header.locator('.public-links a[href="/zh/changelog"][aria-current="page"]').waitFor()
  await header.locator('.public-links a[href="/zh/#guides"]').click()
  await page.waitForURL(base + '/zh/#guides')
  await page.waitForFunction(() => {
    const top = document.querySelector('#guides')?.getBoundingClientRect().top
    return top >= document.querySelector('.public-header').offsetHeight && top < 125
  })
  check(await header.locator('.public-links a[aria-current]').count() === 1, 'Home and guides both active')
  await header.locator('.public-links a[href="/zh/"]').click()
  await page.waitForURL(base + '/zh/')
  await page.waitForFunction(() => window.scrollY === 0)

  await page.setViewportSize({ width: 320, height: 710 })
  await go('/zh/changelog')
  await expectLogin()
  await header.locator('.header-actions button[aria-label]').last().click()
  await header.locator('.site-popover a[href="/zh/#guides"]').click()
  await page.waitForURL(base + '/zh/#guides')
  await page.waitForSelector('#guides')
  await page.evaluate(() => {
    localStorage.setItem('x-token', JSON.stringify('fixture'))
    localStorage.setItem('user-info', JSON.stringify({ uid: 42, username: 'fixture' }))
  })
  await go('/zh/changelog')
  const space = header.getByRole('link', { name: '我的空间' })
  check(await space.getAttribute('href') === '/my', 'Signed-in navigation lost My Space')
  check(await header.evaluate(el => {
    const label = el.querySelector('.nav-login')
    return el.scrollWidth <= innerWidth && label.scrollWidth <= label.clientWidth &&
      label.getBoundingClientRect().height <= 36 &&
      el.querySelector('.brand-logo').getBoundingClientRect().right < el.querySelector('.header-actions').getBoundingClientRect().left
  }), 'Narrow screen header is crowded or wraps')
  return ['same positions', 'login in place', 'localized anchors', 'mobile menu', 'signed-in navigation']
}
