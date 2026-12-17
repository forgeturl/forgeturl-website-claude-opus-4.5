import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_FOLDER_STYLE,
  FOLDER_COLORS,
  FOLDER_STYLES,
  folderColorForIndex,
  normalizeFolderStyle
} from '../src/utils/folderStyle.js'

test('normalizeFolderStyle keeps supported styles and falls back to default', () => {
  for (const style of FOLDER_STYLES) {
    assert.equal(normalizeFolderStyle(style), style)
  }
  assert.equal(normalizeFolderStyle(''), DEFAULT_FOLDER_STYLE)
  assert.equal(normalizeFolderStyle(null), DEFAULT_FOLDER_STYLE)
  assert.equal(normalizeFolderStyle(undefined), DEFAULT_FOLDER_STYLE)
  assert.equal(normalizeFolderStyle('unknown'), DEFAULT_FOLDER_STYLE)
})

test('folderColorForIndex cycles through the homepage palette and handles invalid indices', () => {
  assert.deepEqual(FOLDER_COLORS.slice(0, 3), ['blue', 'violet', 'amber'])
  assert.equal(folderColorForIndex(0), 'blue')
  assert.equal(folderColorForIndex(1), 'violet')
  assert.equal(folderColorForIndex(2), 'amber')
  assert.equal(folderColorForIndex(FOLDER_COLORS.length), 'blue')
  assert.equal(folderColorForIndex(-1), 'blue')
  assert.equal(folderColorForIndex(Number.NaN), 'blue')
})
