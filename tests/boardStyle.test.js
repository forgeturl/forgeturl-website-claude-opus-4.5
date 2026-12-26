import test from 'node:test'
import assert from 'node:assert/strict'
import {
  BOARD_STYLES,
  DEFAULT_BOARD_STYLE,
  normalizeBoardStyle,
} from '../src/utils/boardStyle.js'

test('normalizeBoardStyle keeps supported styles and falls back to borderless default', () => {
  assert.equal(DEFAULT_BOARD_STYLE, 'borderless')
  for (const style of BOARD_STYLES) {
    assert.equal(normalizeBoardStyle(style), style)
  }
  assert.equal(normalizeBoardStyle(''), DEFAULT_BOARD_STYLE)
  assert.equal(normalizeBoardStyle(null), DEFAULT_BOARD_STYLE)
  assert.equal(normalizeBoardStyle(undefined), DEFAULT_BOARD_STYLE)
  assert.equal(normalizeBoardStyle('unknown'), DEFAULT_BOARD_STYLE)
})
