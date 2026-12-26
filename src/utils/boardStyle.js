export const BOARD_STYLE_STORAGE_KEY = 'forgeturl:board-style'
export const DEFAULT_BOARD_STYLE = 'borderless'
export const BOARD_STYLES = ['borderless', 'card']

export function normalizeBoardStyle(value) {
  return BOARD_STYLES.includes(value) ? value : DEFAULT_BOARD_STYLE
}
