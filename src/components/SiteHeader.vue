<template>
  <header class="public-header">
    <div class="public-bar">
      <BrandLogo beta />
      <nav class="public-links">
        <RouterLink v-for="link in links" :key="link.label" :to="link.to" :aria-current="link.current">
          {{ t(link.label) }}
        </RouterLink>
        <a :href="feedback" target="_blank" rel="noopener noreferrer">{{ t('nav.feedback') }} <ArrowUpRightIcon /></a>
        <Popover class="relative" v-slot="{ open }">
          <PopoverButton as="template"><button type="button" class="flex items-center gap-1.5" :class="{ 'text-brand-600 dark:text-brand-300': open }">
            <img src="/sites/github-icon.svg" class="size-4 dark:invert" alt=""> GitHub <ChevronDownIcon />
          </button></PopoverButton>
          <PopoverPanel><div class="site-popover">
            <a v-for="repo in repos" :key="repo.path" :href="repo.path" target="_blank" rel="noopener noreferrer">
              {{ t(repo.label) }} <ArrowUpRightIcon />
            </a>
          </div></PopoverPanel>
        </Popover>
      </nav>
      <div class="header-actions">
        <LanguageSwitcher class="header-language" />
        <ThemeButton />
        <RouterLink v-if="auth.isLoggedIn" class="nav-login" to="/my">{{ t('home.mySpace') }}</RouterLink>
        <button v-else type="button" class="nav-login" @click="loginTarget = '/my'">{{ t('home.signIn') }}</button>
        <Popover class="relative lg:hidden">
          <PopoverButton as="template"><button type="button" class="icon-control" :aria-label="t('home.menu')"><Bars3Icon /></button></PopoverButton>
          <PopoverPanel v-slot="{ close }"><div class="site-popover">
            <RouterLink v-for="link in links" :key="link.label" :to="link.to" :aria-current="link.current" @click="close()">
              {{ t(link.label) }}
            </RouterLink>
            <a :href="feedback" target="_blank" rel="noopener noreferrer">{{ t('nav.feedback') }} <ArrowUpRightIcon /></a>
            <a v-for="repo in repos" :key="repo.path" :href="repo.path" target="_blank" rel="noopener noreferrer">
              GitHub · {{ t(repo.label) }} <ArrowUpRightIcon />
            </a>
          </div></PopoverPanel>
        </Popover>
      </div>
    </div>
  </header>
  <SiteLoginDialog v-model="loginTarget" />
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'
import { ArrowUpRightIcon, Bars3Icon, ChevronDownIcon } from '@heroicons/vue/20/solid'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { useAuthStore } from '@/stores/auth'
import SiteLoginDialog from './SiteLoginDialog.vue'
import BrandLogo from './BrandLogo.vue'
import ThemeButton from './ThemeButton.vue'
import LanguageSwitcher from './LanguageSwitcher.vue'

const loginTarget = defineModel('loginTarget', { type: String, default: '' })
const auth = useAuthStore()
const route = useRoute()
const { homeLink, pageLink } = useLocale()
const { t } = useI18n()

// Vue Router's active link ignores the hash, so distinguish the guides section from Home.
const links = computed(() => {
  const home = homeLink.value
  const onHome = route.path === home.path
  const onGuides = onHome && route.hash === '#guides'
  const changelog = pageLink('/changelog')
  return [
    { label: 'nav.home', to: home, current: onHome && !onGuides ? 'page' : null },
    { label: 'home.guides', to: { ...home, hash: '#guides' }, current: onGuides || route.path.includes('/guides/') ? 'location' : null },
    { label: 'nav.changelog', to: changelog, current: route.path === changelog.path ? 'page' : null },
  ]
})

const feedback = 'https://github.com/forgeturl/forgeturl-server/issues'
const repos = [
  { label: 'nav.frontend', path: 'https://github.com/forgeturl/forgeturl-website-claude-opus-4.5' },
  { label: 'nav.backend', path: 'https://github.com/forgeturl/forgeturl-server' },
]
</script>

<style scoped>
.public-header { position: sticky; top: 0; z-index: 30; background: color-mix(in srgb, var(--panel) 94%, transparent); backdrop-filter: blur(16px); border-bottom: 1px solid color-mix(in srgb, var(--line) 70%, transparent); }
.public-bar { width: min(1136px, 91%); height: 70px; margin: auto; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.public-links, .header-actions { display: flex; align-items: center; flex-shrink: 0; }
.public-links { margin-left: auto; gap: clamp(18px, 2.35vw, 34px); font-size: 14px; font-weight: 500; color: var(--muted); }
.public-links a, .public-links button { white-space: nowrap; flex-shrink: 0; }
.public-links a, .site-popover a { display: flex; align-items: center; gap: .25rem; }
.public-links svg, .site-popover svg { width: 14px; height: 14px; flex-shrink: 0; }
.public-links a:hover, .public-links button:hover, .public-links [aria-current] { color: var(--ink); }
.nav-login {
  display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; padding: 0 16px; min-height: 36px;
  border-radius: 8px; border: 1px solid var(--primary); font-size: 14px; font-weight: 560; white-space: nowrap;
  background: var(--primary); color: var(--primary-fg); box-shadow: var(--shadow);
  transition: background-color .15s var(--ease-out), transform .12s var(--ease-out);
}
.nav-login:hover { background: var(--primary-hover); border-color: var(--primary-hover); }
.nav-login:active { transform: scale(0.97); }
.header-actions { gap: 6px; }
@media (min-width: 1024px) {
  .header-actions { margin-left: 25px; }
  .header-actions::before { content: ''; height: 20px; border-left: 1px solid var(--line); margin-right: 8px; }
}
.site-popover { position: absolute; right: 0; top: calc(100% + 10px); width: max-content; min-width: 170px; max-width: 85vw; padding: 5px; background: var(--panel); border: 1px solid var(--line); box-shadow: var(--shadow-md); border-radius: 10px; font-size: 14px; animation: popoverIn .16s var(--ease-out); }
.site-popover a { justify-content: space-between; gap: 16px; padding: 8px 11px; border-radius: 6px; transition: background-color .12s var(--ease-out), color .12s var(--ease-out); }
.site-popover a[aria-current] { color: var(--accent); font-weight: 550; }
.site-popover a:hover { background: var(--hover); }
@media (min-width: 1024px) and (max-width: 1120px) {
  .public-links { gap: 16px; }
  .header-actions { margin-left: 16px; }
}
@media (max-width: 1023px) { .public-links { display: none; } }
@media (max-width: 760px) {
  .nav-login { font-size: 13px; min-height: 34px; padding: 0 12px; }
}
@media (max-width: 639px) {
  .public-bar { height: 54px; width: calc(100% - 24px); }
  .header-actions { gap: 0; }
}
@media (max-width: 490px) {
  .nav-login { max-width: 86px; padding-inline: 8px; line-height: 1.15; text-align: center; white-space: normal; }
}
@media (max-width: 370px) {
  .header-language :deep(.icon-control svg) { display: none; }
  .nav-login { max-width: 72px; font-size: 12px; padding: 3px 5px; overflow-wrap: anywhere; }
}
</style>
