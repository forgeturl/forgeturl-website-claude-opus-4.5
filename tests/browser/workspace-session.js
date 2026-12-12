// Run against wrangler dev --local --port 8787. The provider, callback and APIs are fixtures.
async (page) => {
  const origin = 'http://127.0.0.1:8787'
  const check = (ok, message) => { if (!ok) throw new Error(message) }
  const profile = { uid: 42, username: 'fixture' }
  const first = { page_id: 'Ofirst', title: 'First', is_self: true }
  const target = { page_id: 'Osecond', title: 'Restored workspace', is_self: true }
  const calls = []
  let scenario = 'expired'
  const url = '/my?page_id=Osecond#bookmarks'
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript((user) => {
    if (sessionStorage.getItem('started')) return
    sessionStorage.setItem('started', 'yes')
    localStorage.setItem('locale', 'zh-CN')
    localStorage.setItem('x-token', JSON.stringify('expired'))
    localStorage.setItem('user-info', JSON.stringify(user))
  }, profile)

  await page.route('http://127.0.0.1/**', async route => {
    const req = route.request()
    const path = new URL(req.url()).pathname
    const headers = {
      'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Expose-Headers': 'X-Token'
    }
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    calls.push(path)
    const reply = (data, code = 1, status = 200) => route.fulfill({ status, headers, json: { code, data, msg: '' } })
    if (path === '/space/getUserInfo') {
      if (scenario === 'expired') await new Promise(resolve => setTimeout(resolve, 350))
      return reply(profile)
    }
    if (path === '/space/getMySpace') {
      if (scenario === 'expired') return reply(null, 40001)
      if (scenario === 'unauthorized') return reply(null, 0, 401)
      if (scenario === 'temporary') return reply(null, 500)
      return reply({ page_briefs: [first, target] })
    }
    if (path === '/space/getPage') {
      if (scenario === 'detail') return reply(null, 40001)
      const id = req.postDataJSON().page_id
      const board = id === target.page_id ? target : first
      return reply({ page: { ...board, version: 1, collections: [], page_conf: { can_edit: true } } })
    }
    if (path === '/login/connector/auth') return reply({ auth_url: origin + '/auth/callback/google?code=fixture' })
    if (path === '/login/connector/callback/google') {
      scenario = 'valid'
      headers['X-Token'] = 'renewed'
      return reply(profile)
    }
    return reply(null, 500)
  })

  const google = page.getByRole('button', { name: '使用 Google 登录', exact: true })
  const login = async () => {
    await google.waitFor()
    check(await page.getByRole('button', { name: '使用微信登录' }).isVisible(), 'Missing WeChat login')
    check(await page.getByRole('button', { name: '使用 GitHub 登录' }).isVisible(), 'Missing GitHub login')
    check(!await page.getByText('Request failed', { exact: true }).count(), 'Blank error leaked')
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Mobile login overflows')
  }
  const restored = () => page.getByRole('heading', { name: /^Restored workspace/ }).waitFor()
  await page.goto(origin + url)
  await login()
  await page.waitForTimeout(500)
  check(await page.evaluate(() => !localStorage.getItem('x-token') && !localStorage.getItem('user-info')), 'Stale profile restored by late response')
  check(calls.filter(p => p === '/space/getMySpace').length === 1 && !calls.includes('/space/getPage'), 'Expired request retried or fetched a page')
  await google.click()
  await restored()
  check(page.url() === origin + url, 'Lost private page selection on sign-in')
  check(await page.evaluate(() => JSON.parse(localStorage.getItem('x-token')) === 'renewed'), 'New session lost')

  // Simulate the return from the WeChat relay with a selected page and hash.
  const relay = new URLSearchParams({
    wechat_token: 'fixture', wechat_user: btoa(encodeURIComponent(JSON.stringify(profile))), redirect: url
  })
  await page.goto(origin + '/?' + relay)
  await restored()
  check(page.url() === origin + url, 'Lost query or hash after the WeChat relay')
  check(await page.locator('html').getAttribute('lang') === 'zh-CN', 'WeChat changed the workspace language')

  scenario = 'temporary'
  await page.reload()
  await page.getByRole('button', { name: '重试', exact: true }).waitFor()
  check(await page.evaluate(() => !!localStorage.getItem('x-token')), 'Temporary failure logged the user out')
  scenario = 'valid'
  await page.getByRole('button', { name: '重试', exact: true }).click()
  await restored()
  for (const [mode, path] of [['unauthorized', url], ['detail', url], ['expired', '/page/Osecond']]) {
    scenario = mode
    if (page.url() === origin + path) await page.reload()
    else await page.goto(origin + path)
    await login()
    await google.click()
    await restored()
    check(page.url() === origin + path, 'Wrong destination after sign-in: ' + mode)
  }
  check(calls.every(p => ['/space/getMySpace', '/space/getUserInfo', '/space/getPage', '/login/connector/auth', '/login/connector/callback/google'].includes(p)), 'Unexpected write or logout')
  return ['mobile 40001', 'late profile', 'OAuth return to selected page', 'WeChat relay', 'temporary retry', '401', 'detail load', 'direct page']
}
