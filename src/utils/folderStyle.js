export const FOLDER_STYLE_STORAGE_KEY = 'forgeturl:folder-style'
export const DEFAULT_FOLDER_STYLE = 'colorful'
export const FOLDER_STYLES = ['colorful', 'soft', 'outline', 'minimal']
export const FOLDER_COLORS = ['blue', 'violet', 'amber', 'emerald', 'rose', 'cyan']

export function normalizeFolderStyle(value) {
  return FOLDER_STYLES.includes(value) ? value : DEFAULT_FOLDER_STYLE
}

export function folderColorForIndex(index) {
  const safe = Number.isInteger(index) && index >= 0 ? index : 0
  return FOLDER_COLORS[safe % FOLDER_COLORS.length]
}
