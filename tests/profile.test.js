import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeLink, validHandle, platforms, linkCaption } from '../src/profile/platforms.js'

test('public handles use safe lowercase slugs and exclude service names', () => {
  for (const value of ['lia', 'liz-work', 'studio_23']) assert.equal(validHandle(value), true)
  for (const value of ['ab', 'a/b', 'abc#', '_ed', 'admin', 'forgeturl', 'a'.repeat(31)]) assert.equal(validHandle(value), false)
})

test('each platform accepts its link and rejects deceptive hosts and unsafe protocols', () => {
  for (const service of Object.values(platforms)) {
    const id = service.id
    if (service.type !== 'url') continue
    const domain = service.domains[0]
    const url = 'https://' + domain + '/person'
    assert.equal(normalizeLink(id, url), url)
    if (service.prefix) assert.equal(normalizeLink(id, '@lin'), 'https://' + service.prefix + 'lin')
    for (const value of ['https://evil' + domain + '/person', 'https://' + domain + '.evil.test', 'https://evil.test\\@' + domain, 'https://' + domain + '@evil.test']) {
      assert.equal(normalizeLink(id, value), '', id)
    }
  }
  for (const value of ['javascript:alert(1)', 'data:text/html,test', 'https://user:pwd@site.example', '//evil.test', 'https://x.com:1234', 'file:///etc/x']) {
    assert.equal(normalizeLink('website', value), '')
  }
  assert.equal(normalizeLink('website', 'example.org/blog'), 'https://example.org/blog')
  assert.equal(normalizeLink('wechat', 'my_example'), 'my_example')
  assert.equal(normalizeLink('wechat', 'https://example.org/'), '')
  assert.equal(normalizeLink('email', 'contact+work@example.org'), 'contact+work@example.org')
  assert.equal(normalizeLink('email', 'hi@example.org?subject=test'), '')
  assert.equal(normalizeLink('unknown', 'https://example.org/'), '')
  assert.equal(normalizeLink('xiaohongshu', 'lin'), '')
  assert.equal(linkCaption({ platform: 'x', value: 'https://x.com/lin' }), '@lin')
  assert.equal(linkCaption({ platform: 'website', value: 'https://blog.example.com/article?source=ref' }), 'blog.example.com')
})
