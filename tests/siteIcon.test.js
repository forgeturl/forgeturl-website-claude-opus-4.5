import test from 'node:test'
import assert from 'node:assert/strict'
import {
  isPublicHost,
  lookupBundledSite,
  monogramInitial,
  monogramTone,
  MONOGRAM_TONES,
  remoteFaviconCandidates
} from '../src/utils/siteIcon.js'

test('lookupBundledSite prefers exact subdomain icons and falls back to root domains', () => {
  assert.deepEqual(lookupBundledSite('drive.google.com'), { type: 'public', icon: 'google-drive-2020' })
  assert.deepEqual(lookupBundledSite('gist.github.com'), { type: 'public', icon: 'github-icon' })
  assert.deepEqual(lookupBundledSite('space.bilibili.com'), { type: 'brand', icon: 'bilibili', color: '#00A1D6' })
  assert.deepEqual(lookupBundledSite('zhuanlan.zhihu.com'), { type: 'brand', icon: 'zhihu', color: '#0066FF' })
  assert.deepEqual(lookupBundledSite('en.wikipedia.org'), { type: 'brand', icon: 'wikipedia', color: '#18181B' })
  assert.equal(lookupBundledSite('unknown-private-blog.example.org'), null)
})

test('isPublicHost blocks localhost, private suffixes, and raw IP addresses', () => {
  assert.equal(isPublicHost('example.com'), true)
  assert.equal(isPublicHost('docs.cloudflare.com'), true)
  assert.equal(isPublicHost('localhost'), false)
  assert.equal(isPublicHost('dev.localhost'), false)
  assert.equal(isPublicHost('wiki.internal'), false)
  assert.equal(isPublicHost('nas.local'), false)
  assert.equal(isPublicHost('192.168.1.10'), false)
  assert.equal(isPublicHost('127.0.0.1'), false)
  assert.equal(isPublicHost('[::1]'), false)
})

test('remoteFaviconCandidates routes public hosts via backend proxy with direct fallback, and keeps private hosts local-only', () => {
  assert.deepEqual(
    remoteFaviconCandidates('https://news.ycombinator.com/item?id=123', 'https://api.brightguo.com'),
    [
      'https://api.brightguo.com/space/favicon?host=news.ycombinator.com',
      'https://news.ycombinator.com/favicon.ico'
    ]
  )
  assert.deepEqual(
    remoteFaviconCandidates('http://localhost:3000/dashboard', 'https://api.brightguo.com'),
    ['http://localhost:3000/favicon.ico']
  )
  assert.deepEqual(
    remoteFaviconCandidates('http://192.168.1.2/admin', 'https://api.brightguo.com'),
    ['http://192.168.1.2/favicon.ico']
  )
  assert.deepEqual(remoteFaviconCandidates('chrome://settings', 'https://api.brightguo.com'), [])
})

test('monogramTone is deterministic and monogramInitial handles unicode titles cleanly', () => {
  const tone = monogramTone('example.com')
  assert.ok(MONOGRAM_TONES.includes(tone))
  assert.equal(monogramTone('EXAMPLE.COM'), tone)
  assert.equal(monogramInitial('忘链工具', 'forgeturl.com'), '忘')
  assert.equal(monogramInitial('', 'example.com'), 'E')
  assert.equal(monogramInitial('', ''), '?')
})
