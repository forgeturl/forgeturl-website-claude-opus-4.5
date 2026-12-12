import { createI18n } from 'vue-i18n'
import en from './locales/en.js'
import zhCN from './locales/zh-CN.js'
import zhTW from './locales/zh-TW.js'
import ja from './locales/ja.js'
import es from './locales/es.js'
import pt from './locales/pt.js'
import de from './locales/de.js'
import fr from './locales/fr.js'
import { preferredLocale, SUPPORTED_LOCALES } from './locale.js'

function detectLocale() {
  if (typeof window === 'undefined') return 'en'
  const lang = new URLSearchParams(window.location.search).get('lang')
  if (SUPPORTED_LOCALES.includes(lang)) return lang
  if (/^\/zh(?:\/|$)/.test(window.location.pathname)) return 'zh-CN'
  return preferredLocale()
}

export const createSiteI18n = (locale = detectLocale()) => createI18n({
  legacy: false,
  locale,
  fallbackLocale: 'en',
  messages: {
    en,
    'zh-CN': zhCN,
    'zh-TW': zhTW,
    ja,
    es,
    pt,
    de,
    fr
  }
})

const i18n = createSiteI18n()

export { LOCALE_STORAGE_KEY, SUPPORTED_LOCALES } from './locale.js'
export default i18n
