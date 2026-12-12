// Run the built site with mock OAuth and fixture reads only. Do not contact a public profile.
async page => {
  const origin = 'http://127.0.0.1:8787'
  const check = (ok, message) => { if (!ok) throw new Error(message) }
  const user = { uid: 42, username: 'fixture' }
  const requests = []
  const failures = []
  page.on('response', r => { if (r.url().startsWith(origin) && r.status() >= 400) failures.push(r.url()) })
  await page.route('**/*', route => {
    const req = route.request()
    const { origin: host, pathname } = new URL(req.url())
    if (host === origin && req.method() === 'GET' && !pathname.startsWith('/d4n3/')) return route.continue()
    if (!['http://127.0.0.1', 'https://api.brightguo.com'].includes(host)) return route.abort()
    const headers = {
      'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Expose-Headers': 'X-Token'
    }
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    requests.push(req.method() + ' ' + pathname)
    const reply = data => route.fulfill({ headers, json: { code: 1, data } })
    if (pathname === '/space/getUserInfo') return reply(user)
    if (pathname === '/space/getMySpace') return reply({ page_briefs: [] })
    if (req.method() !== 'GET') return route.abort()
    if (pathname === '/login/connector/auth') return reply({ auth_url: origin + '/auth/callback/google?code=fixture' })
    if (pathname === '/login/connector/callback/google') {
      headers['X-Token'] = 'fixture'
      return reply(user)
    }
    if (pathname === '/space/profile') return reply({ published: false, revision: 0 })
    return route.abort()
  })

  const home = async path => {
    await page.goto(origin + path, { waitUntil: 'domcontentloaded' })
    await page.locator('#app[data-v-app] .profile-teaser').waitFor()
  }
  const section = page.locator('#profile')
  const signIn = page.getByRole('button', { name: '使用 Google 登录', exact: true })
  await page.setViewportSize({ width: 390, height: 844 })
  await home('/zh/?ref=home')
  await page.locator('.profile-teaser').click()
  await page.waitForURL(origin + '/zh/?ref=home#profile')
  await page.waitForFunction(() => Math.abs(document.querySelector('#profile').getBoundingClientRect().top - 72) < 2)
  check(await section.locator('li').count() === 3 && await section.locator('a').count() === 0, 'The example must not link to people')
  check(await section.locator('img').evaluate(img => img.complete && img.naturalWidth > 0), 'Missing avatar')
  const themes = section.locator('.palette button')
  check(await themes.count() === 5, 'Missing sample colors')
  const colors = new Set()
  for (const button of await themes.all()) {
    await button.click()
    check(await button.getAttribute('aria-pressed') === 'true', 'Theme not selected')
    colors.add(await section.locator('figure').evaluate(el => getComputedStyle(el).backgroundImage))
  }
  check(colors.size === 5, 'Theme buttons did not update the card')
  check(!requests.some(call => call.includes('/space/')), 'Sample read a real profile')
  await section.getByRole('button', { name: '创建我的主页' }).click()
  await signIn.waitFor()
  await page.keyboard.press('Escape')
  await signIn.waitFor({ state: 'hidden' })
  check(!await page.evaluate(() => sessionStorage.getItem('login-redirect')), 'Cancelled create left a redirect')
  await page.locator('.hero-actions .cta').first().click()
  await signIn.click()
  await page.waitForURL(origin + '/my')
  await page.waitForSelector('#app[data-v-app]')
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear() })

  await page.setViewportSize({ width: 1360, height: 840 })
  await home('/zh/#profile')
  await section.getByRole('button', { name: '创建我的主页' }).click()
  await signIn.click()
  await page.waitForURL(origin + '/profile')
  await page.locator('[data-field="handle"]').waitFor()
  check(await page.evaluate(() => !sessionStorage.getItem('login-redirect')), 'Login failed to clear redirect')
  await home('/zh/')
  await section.getByRole('link', { name: '管理我的主页' }).click()
  await page.waitForURL(origin + '/profile')
  await page.locator('[data-field="handle"]').waitFor()
  const allowed = ['POST /space/getUserInfo', 'POST /space/getMySpace', 'GET /space/profile',
    'GET /login/connector/auth', 'GET /login/connector/callback/google']
  check(requests.every(req => allowed.includes(req)), 'Unexpected request ' + requests.join(', '))
  check(!failures.length, 'Asset failures ' + failures.join(', '))
  return ['mobile jump', '5 local themes', 'cancel then workspace', 'login then editor', 'manage', 'no profile writes']
}
