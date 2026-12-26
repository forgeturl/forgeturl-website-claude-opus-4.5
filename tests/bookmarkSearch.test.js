import test from 'node:test'
import assert from 'node:assert/strict'
import { matchesBookmark, partitionSublinkOptions, resolveBookmarkMatch, sublinkOptions } from '../src/utils/bookmarkSearch.js'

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

test('sub-link filters skip blank titles, deduplicate per bookmark and rank by usage', () => {
  const groups = [{ links: [docs, { sub_links: [{ sub_title: 'Notes' }, { sub_title: 'Notes' }, { sub_title: ' ' }] }] }, {}]
  assert.deepEqual(sublinkOptions(groups), [{ title: 'Notes', count: 2 }, { title: 'Examples', count: 1 }])
})

test('resolveBookmarkMatch returns exact sub-link targets and prevents cross-sublink leaks', () => {
  const multi = {
    title: 'device-manage',
    url: 'https://main.example',
    sub_links: [
      { sub_title: 'eu_test', sub_url: 'https://eu-test.example' },
      { sub_title: 'us_onl', sub_url: 'https://us-onl.example' },
      { sub_title: 'eu_onl', sub_url: 'https://eu-onl.example' },
    ],
  }
  const uniqueHit = resolveBookmarkMatch(multi, 'eu_test', '')
  assert.equal(uniqueHit.matched, true)
  assert.equal(uniqueHit.targetUrl, 'https://eu-test.example')
  assert.equal(uniqueHit.targetSublink.sub_title, 'eu_test')
  assert.equal(uniqueHit.ambiguousSublinks, false)

  const ambiguous = resolveBookmarkMatch(multi, 'eu_', '')
  assert.equal(ambiguous.matched, true)
  assert.equal(ambiguous.ambiguousSublinks, true)
  assert.equal(ambiguous.targetSublink, null)
  assert.equal(ambiguous.matchedSublinks.length, 2)

  // With us_onl selected, searching eu_test must NOT match
  assert.equal(resolveBookmarkMatch(multi, 'eu_test', 'us_onl').matched, false)
  // With us_onl selected, searching common title returns us_onl destination
  const filteredCommon = resolveBookmarkMatch(multi, 'device', 'us_onl')
  assert.equal(filteredCommon.matched, true)
  assert.equal(filteredCommon.targetUrl, 'https://us-onl.example')
})

test('partitionSublinkOptions splits top items from overflow safely', () => {
  assert.deepEqual(partitionSublinkOptions([]), { visible: [], overflow: [] })
  assert.deepEqual(partitionSublinkOptions(null), { visible: [], overflow: [] })
  const four = [{ title: 'A', count: 4 }, { title: 'B', count: 3 }, { title: 'C', count: 2 }, { title: 'D', count: 1 }]
  assert.deepEqual(partitionSublinkOptions(four), { visible: four, overflow: [] })
  const six = [...four, { title: 'E', count: 1 }, { title: 'F', count: 1 }]
  assert.deepEqual(partitionSublinkOptions(six, 4), {
    visible: four,
    overflow: [{ title: 'E', count: 1 }, { title: 'F', count: 1 }],
  })
})
