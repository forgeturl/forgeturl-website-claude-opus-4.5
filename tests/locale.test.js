import test from 'node:test'
import assert from 'node:assert/strict'
import { browserLocale, localizedPage, SUPPORTED_LOCALES } from '../src/i18n/locale.js'
import { changelog } from '../src/i18n/changelog.js'

test('browser languages respect preference order and Chinese script and region', () => {
  for (const locale of ['zh', 'zh-CN', 'zh-Hans-HK', 'zh-SG']) assert.equal(browserLocale([locale]), 'zh-CN')
  for (const locale of ['zh-Hant', 'zh-Hant-CN', 'zh-HK', 'zh_TW', 'zh-MO']) assert.equal(browserLocale([locale]), 'zh-TW')
  assert.equal(browserLocale(['ko-KR', 'pt-BR', 'en-US']), 'pt')
  assert.equal(browserLocale(['en-GB', 'zh-CN']), 'en')
  assert.equal(browserLocale(['ru', 'it']), 'en')
  assert.equal(browserLocale([]), 'en')
})

test('localized pages preserve the section and unrelated parameters on manual changes', () => {
  const original = { from: 'ref', lang: 'de' }
  for (const path of ['/', '/privacy', '/terms', '/changelog', '/guides/share-bookmarks']) {
    const cn = localizedPage(path, 'zh-CN', original, '#guides')
    assert.deepEqual(cn, { path: '/zh' + path, query: { from: 'ref' }, hash: '#guides' })
    assert.equal(localizedPage(cn.path, 'en').path, path)
    assert.equal(localizedPage(cn.path, 'ja').query.lang, 'ja')
  }
  assert.equal(original.lang, 'de')
  for (const code of SUPPORTED_LOCALES) {
    assert.deepEqual(Object.keys(changelog[code]), Object.keys(changelog.en))
  }
})
