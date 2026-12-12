<template>
  <footer class="site-footer">
    <BrandLogo />
    <RouterLink :to="pageLink('/changelog')">{{ t('nav.changelog') }}</RouterLink>
    <RouterLink :to="pageLink('/privacy')">{{ t('footer.privacyPolicy') }}</RouterLink>
    <RouterLink :to="pageLink('/terms')">{{ t('footer.termsOfService') }}</RouterLink>
  </footer>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import BrandLogo from './BrandLogo.vue'

const { t } = useI18n()
const { pageLink } = useLocale()
</script>

<style scoped>
.site-footer { margin: 0 auto; width: min(1096px, 90%); display: flex; gap: 16px 28px; align-items: center; flex-wrap: wrap; padding: 36px 0 48px; border-top: 1px solid var(--line); color: var(--muted); font-size: 14px; }
.site-footer a:first-child { margin-right: auto; }
.site-footer a:hover { color: var(--accent); }
@media (max-width: 639px) { .site-footer a:first-child { flex-basis: 100%; } }
</style>
