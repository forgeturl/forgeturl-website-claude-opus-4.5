// Run against a production build via wrangler dev --local --port 8787.
// Simulate a tab left open across releases without touching a real account.
async (page) => {
  const origin = 'http://127.0.0.1:8787'
  const check = (ok, message) => { if (!ok) throw new Error(message) }
  const profile = { uid: 123, username: 'fixture' }
  const board = { page_id: 'Otest', title: 'Workspace fixture', is_self: true, version: 1, page_conf: { can_edit: true }, collections: [] }
  const calls = []
  let failures = 0
  let documents = 0
  page.on('request', request => {
    if (request.isNavigationRequest() && request.url() === origin + '/my') documents++
  })
  await page.addInitScript(user => {
    localStorage.setItem('locale', 'zh-CN')
    localStorage.setItem('x-token', JSON.stringify('fixture'))
    localStorage.setItem('user-info', JSON.stringify(user))
  }, profile)
  await page.route('http://127.0.0.1/**', route => {
    const request = route.request()
    const key = new URL(request.url()).pathname.split('/').pop()
    if (request.method() !== 'OPTIONS') calls.push(key)
    const data = { users: { count: 1 }, getUserInfo: profile, getMySpace: { page_briefs: [board] }, getPage: { page: board } }[key]
    return route.fulfill({ headers: {
      'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
    }, json: { code: 1, data } })
  })
  await page.route('**/assets/MySpace-*.js', route => {
    if (failures === 0) return route.continue()
    failures--
    return route.fulfill({ status: 404, contentType: 'text/html', body: 'Deleted chunk' })
  })

  const openSpace = async (missing) => {
    await page.goto(origin + '/zh/')
    const link = page.locator('a[href="/my"]').first()
    await link.waitFor()
    failures = missing
    documents = 0
    await link.click()
  }
  const loaded = () => page.getByRole('heading', { name: board.title }).waitFor()
  await openSpace(0)
  await loaded()
  check(documents === 0, 'A healthy SPA navigation reloaded the document')
  await openSpace(1)
  await loaded()
  check(documents === 1 && failures === 0, 'A stale workspace chunk did not recover with one navigation')
  await openSpace(2)
  await page.getByRole('button', { name: '重试' }).waitFor()
  check(documents === 1 && failures === 0, 'A failed recovery did not stop')
  await page.getByRole('button', { name: '重试' }).click()
  await loaded()
  check(documents === 2, 'Manual retry did not reload the workspace')
  check(calls.every(key => ['users', 'getUserInfo', 'getMySpace', 'getPage'].includes(key)), 'Unexpected write during recovery')
  return ['normal SPA', 'recover missing chunk', 'stop after one retry', 'manual retry', 'read-only APIs']
}
