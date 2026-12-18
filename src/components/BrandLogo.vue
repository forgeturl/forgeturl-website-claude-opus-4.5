<template>
  <RouterLink :to="homeLink" class="brand-logo" :aria-label="beta ? 'ForgetURL Beta' : 'ForgetURL'">
    <img src="/favicon.svg" width="29" height="29" alt="">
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
.brand-logo { display: inline-flex; flex: none; align-items: center; gap: 7px; color: var(--ink); letter-spacing: -.055em; font-size: 20px; font-weight: 720; white-space: nowrap; }
.brand-logo span { color: var(--muted); font-size: 10px; font-weight: 500; letter-spacing: 0; border: 1px solid var(--line); padding: 0 4px; border-radius: 4px; }
@media (max-width: 639px) {
  .brand-logo { gap: 6px; font-size: 18px; }
  .brand-logo img { width: 24px; }
  .brand-logo span { display: none; }
}
</style>
