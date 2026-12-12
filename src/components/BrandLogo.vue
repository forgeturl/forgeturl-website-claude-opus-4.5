<template>
  <RouterLink :to="homeLink" class="brand-logo" :aria-label="beta ? 'ForgetURL Beta' : 'ForgetURL'">
    <img src="/favicon.svg" width="34" height="34" alt="">
    ForgetURL
    <span v-if="beta">Beta</span>
  </RouterLink>
</template>

<script setup>
import { useLocale } from '@/composables/useLocale'

defineProps({ beta: Boolean })
const { homeLink } = useLocale()
</script>

<style scoped>
.brand-logo { display: inline-flex; align-items: center; gap: 9px; color: var(--ink); letter-spacing: -.055em; font-size: 21px; font-weight: 760; white-space: nowrap; }
.brand-logo span { background: var(--tint); color: var(--accent); font-size: 10px; font-weight: 650; letter-spacing: .02em; padding: 2px 6px; border-radius: 5px; }
@media (max-width: 639px) {
  .brand-logo { gap: 6px; font-size: 18px; }
  .brand-logo img { width: 28px; }
  .brand-logo span { display: none; }
}
</style>
