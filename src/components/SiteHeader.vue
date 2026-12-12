<template>
  <header class="public-header">
    <div class="public-bar">
      <BrandLogo beta />
      <nav class="public-links">
        <RouterLink :to="homeLink">{{ t('nav.home') }}</RouterLink>
        <a v-if="isHome" href="#guides">{{ t('home.guides') }}</a>
        <RouterLink :to="pageLink('/changelog')">{{ t('nav.changelog') }}</RouterLink>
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
        <slot name="language"><LanguageSwitcher /></slot>
        <ThemeButton />
        <slot />
        <Popover class="relative lg:hidden">
          <PopoverButton as="template"><button type="button" class="icon-control" :aria-label="t('home.menu')"><Bars3Icon /></button></PopoverButton>
          <PopoverPanel v-slot="{ close }"><div class="site-popover">
            <RouterLink :to="homeLink" @click="close()">{{ t('nav.home') }}</RouterLink>
            <a v-if="isHome" href="#guides" @click="close()">{{ t('home.guides') }}</a>
            <RouterLink :to="pageLink('/changelog')" @click="close()">{{ t('nav.changelog') }}</RouterLink>
            <a :href="feedback" target="_blank" rel="noopener noreferrer">{{ t('nav.feedback') }} <ArrowUpRightIcon /></a>
            <a v-for="repo in repos" :key="repo.path" :href="repo.path" target="_blank" rel="noopener noreferrer">
              GitHub · {{ t(repo.label) }} <ArrowUpRightIcon />
            </a>
          </div></PopoverPanel>
        </Popover>
      </div>
    </div>
  </header>
</template>

<script setup>
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'
import { ArrowUpRightIcon, Bars3Icon, ChevronDownIcon } from '@heroicons/vue/20/solid'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import BrandLogo from './BrandLogo.vue'
import ThemeButton from './ThemeButton.vue'
import LanguageSwitcher from './LanguageSwitcher.vue'

defineProps({ isHome: Boolean })
const { homeLink, pageLink } = useLocale()
const { t } = useI18n()
const feedback = 'https://github.com/forgeturl/forgeturl-server/issues'
const repos = [
  { label: 'nav.frontend', path: 'https://github.com/forgeturl/forgeturl-website-claude-opus-4.5' },
  { label: 'nav.backend', path: 'https://github.com/forgeturl/forgeturl-server' },
]
</script>

<style scoped>
.public-header { position: sticky; top: 0; z-index: 30; background: color-mix(in srgb, var(--panel) 94%, transparent); backdrop-filter: blur(16px); border-bottom: 1px solid color-mix(in srgb, var(--line) 70%, transparent); }
.public-bar { width: min(1136px, 91%); height: 70px; margin: auto; display: flex; align-items: center; justify-content: space-between; }
.public-links, .header-actions { display: flex; align-items: center; }
.public-links { margin-left: auto; gap: clamp(18px, 2.35vw, 34px); font-size: 14px; font-weight: 500; color: var(--muted); }
.public-links a, .site-popover a { display: flex; align-items: center; gap: .25rem; }
.public-links svg, .site-popover svg { width: 14px; height: 14px; }
.public-links a:hover, .public-links button:hover, .public-links .router-link-active { color: var(--ink); }
.header-actions { gap: 6px; }
@media (min-width: 1024px) {
  .header-actions { margin-left: 25px; }
  .header-actions::before { content: ''; height: 20px; border-left: 1px solid var(--line); margin-right: 8px; }
}
.site-popover { position: absolute; right: 0; top: calc(100% + 12px); width: max-content; min-width: 170px; max-width: 85vw; padding: 6px; background: var(--panel); border: 1px solid var(--line); box-shadow: 0 12px 28px #12161f17; border-radius: 14px; font-size: 14px; }
.site-popover a { justify-content: space-between; gap: 16px; padding: 10px 12px; border-radius: 8px; }
.site-popover a:hover { background: var(--tint); }
@media (max-width: 1023px) { .public-links { display: none; } }
@media (max-width: 639px) {
  .public-bar { height: 54px; width: calc(100% - 24px); }
  .header-actions { gap: 0; }
}
</style>
