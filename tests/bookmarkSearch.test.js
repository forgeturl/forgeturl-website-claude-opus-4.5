import test from 'node:test'
import assert from 'node:assert/strict'
import { matchesBookmark, sublinkOptions } from '../src/utils/bookmarkSearch.js'

const docs = {
  title: 'Vue Guide', url: 'https://vuejs.org', tags: ['Reference'],
  sub_links: [
    { sub_title: '  Examples ', sub_url: 'https://play.vuejs.org' },
    { sub_title: 'Notes', sub_url: '' },
  ],
}

test('search includes tags, hosts, titles and sub-link destinations', () => {
  for (const query of ['GUIDE', 'Vuejs', 'ref', 'example', 'PLAY.']) {
    assert.ok(matchesBookmark(docs, query), query)
  }
  assert.ok(!matchesBookmark({}, 'anything'))
  assert.ok(matchesBookmark({}, ''))
})

test('the selected sub-link and search text must both match the same bookmark', () => {
  assert.ok(matchesBookmark(docs, 'vue', 'Examples'))
  assert.ok(!matchesBookmark(docs, 'vue', 'Recipes'))
  assert.ok(!matchesBookmark(docs, 'unrelated', 'Examples'))
  assert.ok(!matchesBookmark({}, '', 'Examples'))
})

test('sub-link filters skip blank titles, preserve unconfigured links and rank by usage', () => {
  const groups = [{ links: [docs, { sub_links: [{ sub_title: 'Notes' }, { sub_title: ' ' }] }] }, {}]
  assert.deepEqual(sublinkOptions(groups), [{ title: 'Notes', count: 2 }, { title: 'Examples', count: 1 }])
})
