export const LOCALE_STORAGE_KEY = 'locale'
export const SUPPORTED_LOCALES = ['en', 'zh-CN', 'zh-TW', 'ja', 'es', 'pt', 'de', 'fr']

// Walk the preference list in order, including when the first language isn't supported.
export function browserLocale(languages) {
  for (const language of languages) {
    const [base, ...parts] = String(language).toLowerCase().replaceAll('_', '-').split('-')
    if (base === 'zh') {
      if (parts.includes('hans')) return 'zh-CN'
      return parts.some(part => ['hant', 'tw', 'hk', 'mo'].includes(part)) ? 'zh-TW' : 'zh-CN'
    }
    if (SUPPORTED_LOCALES.includes(base)) return base
  }
  return 'en'
}

export function preferredLocale() {
  try {
    const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY)
    if (SUPPORTED_LOCALES.includes(saved)) return saved
  } catch { /* Storage can be unavailable in a private browser. */ }
  if (typeof navigator === 'undefined') return 'en'
  return browserLocale(navigator.languages?.length ? navigator.languages : [navigator.language])
}

export function rememberLocale(code) {
  if (!SUPPORTED_LOCALES.includes(code)) return
  try { window.localStorage.setItem(LOCALE_STORAGE_KEY, code) } catch { /* session only */ }
}

// The two published languages have static paths. Other UI choices travel with
// the URL so that a reload or a new tab can restore the language.
export function localizedPage(path, code, query = {}, hash = '') {
  const base = path.replace(/^\/zh(?=\/|$)/, '') || '/'
  const chinese = code === 'zh-CN' || (code === 'zh-TW' && base !== '/')
  const params = { ...query }
  if (code === 'zh-CN' || code === 'en') delete params.lang
  else params.lang = code
  return { path: chinese ? '/zh' + base : base, query: params, hash }
}
