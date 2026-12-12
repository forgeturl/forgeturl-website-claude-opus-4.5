// Built site, synthetic login and isolated API. Never write to a real profile.
async (page) => {
  const origin = 'http://127.0.0.1:8787'
  const assert = (ok, why) => { if (!ok) throw new Error(why) }
  const user = { uid: 42, username: 'session-only' }
  let current = { published: false, revision: 0 }
  let tokenLeaked = false
  let conflict = true
  await page.addInitScript(user => {
    localStorage.setItem('locale', 'zh-CN')
    localStorage.setItem('x-token', JSON.stringify('profile-test'))
    localStorage.setItem('user-info', JSON.stringify(user))
  }, user)
  await page.route('http://127.0.0.1/**', async route => {
    const request = route.request()
    const url = new URL(request.url())
    const headers = {
      'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': 'Content-Type,X-Token', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
    }
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    const reply = (data, code = 1, msg = '', status = 200) => route.fulfill({ status, headers, json: { code, msg, data } })
    if (url.pathname === '/space/getUserInfo') return reply(user)
    if (url.pathname === '/space/publicProfile') {
      tokenLeaked ||= !!request.headers()['x-token']
      if (!current.published || current.handle !== url.searchParams.get('handle')) return reply(null, 40400, 'missing', 404)
      return reply(current)
    }
    if (url.pathname !== '/space/profile' || !request.headers()['x-token']) return reply(null, 40001)
    if (request.method() === 'GET') return reply(current)
    const data = request.postDataJSON()
    if (conflict) { conflict = false; return reply(null, 40900, 'taken') }
    if (data.action === 'publish') current = data
    current.published = data.action === 'publish'
    current.revision++
    return reply({ published: current.published, revision: current.revision })
  })
  await page.goto(origin + '/profile')
  await page.locator('[data-field="handle"]').fill('@Example_page')
  await page.locator('[data-field="name"]').fill('Test profile')
  await page.locator('textarea').fill('A public test bio')
  await page.locator('.palette button').nth(2).click()
  await page.locator('.fields .empty-add').click()
  assert(await page.locator('[data-platform]').count() >= 40, 'Incomplete picker')
  await page.locator('.picker .search input').fill('GitHub')
  await page.locator('[data-platform="github"]').click()
  const field = page.locator('.picker label input').first()
  const submit = page.locator('.picker [type="submit"]')
  await field.fill('https://example.org/invalid')
  await submit.click()
  await page.locator('.picker [role=alert]').waitFor()
  await field.fill('@example')
  await submit.click()
  await page.locator('.link-heading .add').click()
  await page.locator('[data-platform="wechat"]').click()
  await field.fill('example_wechat')
  await submit.click()
  await page.locator('li [title="上移"]').last().click()
  const publish = page.locator('.tools .btn-primary')
  await publish.click()
  await page.getByText(/地址已被使用/).waitFor()
  await publish.click()
  await page.waitForSelector('.live-bar')
  assert(current.handle === 'example_page' && current.links[0].platform === 'wechat', 'Bad address or sort')
  assert(current.links[1].value === 'https://github.com/example', 'Shortcut failed')
  assert(!JSON.stringify(current).includes('session-only'), 'Private data sent')
  await page.setViewportSize({ width: 375, height: 812 })
  await page.locator('.preview-switch').click()
  await page.locator('aside .contact').first().waitFor()
  await page.goto(origin + '/@example_page')
  await page.locator('button.contact').waitFor()
  assert(!tokenLeaked, 'Public request included a session token')
  assert(await page.locator('.contacts a').getAttribute('href') === current.links[1].value, 'Wrong destination')
  await page.locator('.share-trigger').click()
  await page.waitForSelector('.share-sheet img[src^="data:image/png"]')
  await page.keyboard.press('Escape')
  await page.goto(origin + '/profile')
  page.once('dialog', dialog => dialog.accept())
  await page.locator('.hide').click()
  await page.locator('.live-bar').waitFor({ state: 'detached' })
  assert(!current.published, 'Unpublish failed')
  await page.goto(origin + '/@example_page')
  await page.getByText('主页暂不可用').waitFor()
  assert(!await page.locator('.contacts').count(), 'Removed page still shows contact data')
  return ['picker', 'validation', 'order', 'conflict', 'guest', 'QR', 'unpublish']
}
