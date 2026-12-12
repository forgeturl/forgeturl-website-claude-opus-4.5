import { ref, watch } from 'vue'

export function useBoardView(pageId) {
  const searchQuery = ref('')
  const activeSublink = ref('')
  const compact = ref(false)
  const preference = 'forgeturl:compact'
  try { compact.value = localStorage.getItem(preference) === 'true' } catch { /* storage unavailable */ }
  watch(compact, value => {
    try { localStorage.setItem(preference, String(value)) } catch { /* page-local preference */ }
  })
  watch(pageId, () => {
    searchQuery.value = ''
    activeSublink.value = ''
  })
  return { searchQuery, activeSublink, compact }
}
