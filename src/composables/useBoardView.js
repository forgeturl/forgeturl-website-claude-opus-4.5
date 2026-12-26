import { ref, watch } from 'vue'
import { DEFAULT_FOLDER_STYLE, FOLDER_STYLE_STORAGE_KEY, normalizeFolderStyle } from '@/utils/folderStyle'
import { BOARD_STYLE_STORAGE_KEY, DEFAULT_BOARD_STYLE, normalizeBoardStyle } from '@/utils/boardStyle'

export function useBoardView(pageId) {
  const searchQuery = ref('')
  const activeSublink = ref('')
  const compact = ref(false)
  const folderStyle = ref(DEFAULT_FOLDER_STYLE)
  const boardStyle = ref(DEFAULT_BOARD_STYLE)
  const preference = 'forgeturl:compact'
  try { compact.value = localStorage.getItem(preference) === 'true' } catch { /* storage unavailable */ }
  try {
    const storedStyle = localStorage.getItem(FOLDER_STYLE_STORAGE_KEY)
    if (storedStyle) folderStyle.value = normalizeFolderStyle(storedStyle)
  } catch { /* storage unavailable */ }
  try {
    const storedBoardStyle = localStorage.getItem(BOARD_STYLE_STORAGE_KEY)
    if (storedBoardStyle) boardStyle.value = normalizeBoardStyle(storedBoardStyle)
  } catch { /* storage unavailable */ }
  watch(compact, value => {
    try { localStorage.setItem(preference, String(value)) } catch { /* page-local preference */ }
  })
  watch(folderStyle, value => {
    const normalized = normalizeFolderStyle(value)
    if (normalized !== value) {
      folderStyle.value = normalized
      return
    }
    try { localStorage.setItem(FOLDER_STYLE_STORAGE_KEY, normalized) } catch { /* page-local preference */ }
  })
  watch(boardStyle, value => {
    const normalized = normalizeBoardStyle(value)
    if (normalized !== value) {
      boardStyle.value = normalized
      return
    }
    try { localStorage.setItem(BOARD_STYLE_STORAGE_KEY, normalized) } catch { /* page-local preference */ }
  })
  watch(pageId, () => {
    searchQuery.value = ''
    activeSublink.value = ''
  })
  return { searchQuery, activeSublink, compact, folderStyle, boardStyle }
}
