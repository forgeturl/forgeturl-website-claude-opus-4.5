import { ref, watch } from 'vue'
import { DEFAULT_FOLDER_STYLE, FOLDER_STYLE_STORAGE_KEY, normalizeFolderStyle } from '@/utils/folderStyle'

export function useBoardView(pageId) {
  const searchQuery = ref('')
  const activeSublink = ref('')
  const compact = ref(false)
  const folderStyle = ref(DEFAULT_FOLDER_STYLE)
  const preference = 'forgeturl:compact'
  try { compact.value = localStorage.getItem(preference) === 'true' } catch { /* storage unavailable */ }
  try {
    const storedStyle = localStorage.getItem(FOLDER_STYLE_STORAGE_KEY)
    if (storedStyle) folderStyle.value = normalizeFolderStyle(storedStyle)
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
  watch(pageId, () => {
    searchQuery.value = ''
    activeSublink.value = ''
  })
  return { searchQuery, activeSublink, compact, folderStyle }
}
