<template>
  <div>
    <SiteHeader />
    <main>
      <h1>{{ t('nav.changelog') }}</h1>
      <article v-for="([date, version, key]) in releases" :key="date">
        <div class="release"><time :datetime="date">{{ date }}</time><span v-if="version">{{ version }}</span></div>
        <div>
          <h2>{{ copy[key][0] }}</h2>
          <p>{{ copy[key][1] }}</p>
        </div>
      </article>
    </main>
    <SiteFooter />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import SiteHeader from '@/components/SiteHeader.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import { changelog } from '@/i18n/changelog'

const { t, locale } = useI18n()
const copy = computed(() => changelog[locale.value] || changelog.en)
const releases = [
  ['2026-12-13', '', 'profile'],
  ['2026-12-12', '', 'search'],
  ['2026-03-26', 'v0.1.3', 'languages'],
  ['2026-03-09', 'v0.1.2', 'wechat'],
  ['2026-01-16', 'v0.1.1', 'navigation'],
  ['2026-01-01', 'v0.1.0', 'launch']
]
</script>

<style scoped>
main { max-width: 874px; padding: clamp(32px,6vw,68px) 22px; margin: auto; }
h1 { font-size: clamp(28px,4vw,38px); font-weight: 720; letter-spacing: -.04em; margin-bottom: 30px; }
article { display: grid; grid-template-columns: 150px 1fr; gap: 24px; border-top: 1px solid var(--line); padding: 28px 0; }
article:first-of-type { background: var(--tint); border: none; border-radius: 16px; margin: 0 -22px 8px; padding-inline: 22px; }
article:first-of-type + article { border-top: none; }
.release { color: var(--muted); line-height: 1.9; font-size: 14px; font-variant-numeric: tabular-nums; }
article:first-of-type time { color: var(--accent); font-weight: 600; }
.release span { display: block; font-size: 13px; }
h2 { font-size: 20px; font-weight: 650; line-height: 1.45; letter-spacing: -.02em; }
p { margin-top: 8px; line-height: 1.8; font-size: 15px; color: color-mix(in srgb,var(--muted) 68%,var(--ink)); }
@media (max-width: 680px) {
  article { grid-template-columns: 1fr; gap: 5px; padding-block: 20px; }
  article:first-of-type { margin-inline: -10px; padding-inline: 10px; }
  .release { display: flex; gap: 10px; align-items: baseline; }
  h2 { font-size: 18px; }
}
</style>
