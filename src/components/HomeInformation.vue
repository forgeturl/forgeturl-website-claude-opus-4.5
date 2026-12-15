<template>
  <div class="info" :lang="lang">
    <section id="guides">
      <h2>{{ content.heading }}</h2>
      <p class="intro">{{ content.intro }}</p>
      <div class="guides">
        <RouterLink v-for="guide in guidesFor(lang)" :key="guide.path" :to="pageLink(guide.path)" :class="guide.topic">
          <span class="symbol"><component :is="icons[guide.topic]" /></span>
          <h3>{{ guide.label }} <ArrowRightIcon /></h3>
          <p>{{ guide.teaser }}</p>
        </RouterLink>
      </div>
    </section>
    <section class="faq">
      <div>
        <h2>{{ content.faqTitle }}</h2>
        <nav aria-label="Homepage language">
          <a href="/" @click.prevent="setLocale('en')" lang="en" hreflang="en" :aria-current="zh ? undefined : 'page'">English</a>
          <a href="/zh/" @click.prevent="setLocale('zh-CN')" lang="zh-CN" hreflang="zh-CN" :aria-current="zh ? 'page' : undefined">简体中文</a>
        </nav>
      </div>
      <div>
        <details v-for="[question, answer] in content.faq" :key="question">
          <summary>{{ question }} <PlusIcon /></summary>
          <p>{{ answer }}</p>
        </details>
      </div>
    </section>
    <section class="source">
      <img class="dark:invert" src="/sites/github-icon.svg" alt="" width="35" height="35" loading="lazy">
      <div><h2>{{ content.sourceLabel }}</h2><p>{{ content.sourceText }}</p></div>
      <a href="https://github.com/forgeturl/forgeturl-website-claude-opus-4.5" target="_blank" rel="noopener">
        {{ zh ? '前端源码' : 'Frontend' }} <ArrowUpRightIcon />
      </a>
      <a href="https://github.com/forgeturl/forgeturl-server" target="_blank" rel="noopener">
        {{ zh ? '后端源码' : 'Server' }} <ArrowUpRightIcon />
      </a>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowDownTrayIcon, ArrowRightIcon, ArrowUpRightIcon, MagnifyingGlassIcon, PlusIcon, ShareIcon } from '@heroicons/vue/24/outline'
import { homeContent } from '@/seo/site'
import { useLocale } from '@/composables/useLocale'
import { guidesFor } from '@/seo/guides'

const icons = { import: ArrowDownTrayIcon, search: MagnifyingGlassIcon, share: ShareIcon }
const { locale } = useI18n()
const { pageLink, setLocale } = useLocale()
const zh = computed(() => locale.value.startsWith('zh'))
const lang = computed(() => zh.value ? 'zh-CN' : 'en')
const content = computed(() => homeContent[lang.value])
</script>

<style scoped>
.info { margin: 0 auto; width: min(1096px, 89%); padding: 24px 0 60px; }
h2 { font-size: clamp(26px,2.35vw,34px); letter-spacing: -.04em; font-weight: 680; line-height: 1.3; text-wrap: balance; }
p { line-height: 1.75; color: var(--muted); text-wrap: pretty; }
#guides > h2, .intro { text-align: center; }
.intro { margin: 14px auto 34px; max-width: 700px; text-wrap: balance; }
.guides { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 21px; }
.guides a { padding: 25px 26px 28px; border: 1px solid var(--line); border-radius: 12px; background: var(--panel); box-shadow: var(--shadow); transition: border-color .18s var(--ease-out), box-shadow .18s var(--ease-out), transform .18s var(--ease-out); }
.guides a:hover { border-color: color-mix(in srgb, var(--ink) 22%, var(--line)); box-shadow: var(--shadow-md); transform: translateY(-2px); }
.symbol { width: 40px; height: 40px; background: var(--hover); border: 1px solid var(--line); color: var(--ink); display: grid; place-items: center; border-radius: 10px; }
.search .symbol, .share .symbol { background: var(--hover); color: var(--ink); }
.symbol svg { width: 21px; height: 21px; stroke-width: 1.8; }
h3, summary { font-weight: 600; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
h3 { font-size: 19px; margin: 18px 0 7px; letter-spacing: -.025em; }
h3 svg, summary svg, .source svg { width: 18px; flex: none; color: var(--muted); stroke-width: 2; transition: transform .18s var(--ease-out), color .15s; }
.guides a:hover h3 svg { transform: translateX(3px); }
a:hover :is(svg,h3), summary:hover { color: var(--accent); }
.guides p { font-size: 15px; }
.faq { padding: 78px 0; display: grid; grid-template-columns: 32% 1fr; gap: 7%; border-top: 1px solid var(--line); margin-top: 86px; }
.faq h2 { padding-top: 10px; }
nav { display: flex; align-items: center; gap: 19px; font-size: 14px; margin-top: 16px; color: var(--muted); }
nav a:hover, nav a[aria-current] { color: var(--accent); }
details { border-bottom: 1px solid var(--line); }
summary { list-style: none; padding: 19px 0; cursor: pointer; }
summary::-webkit-details-marker { display: none; }
details[open] svg { transform: rotate(45deg); }
details p { padding: 0 30px 19px 0; font-size: 15px; }
.source { display: flex; background: var(--surface); border: 1px solid var(--line); border-radius: 12px; gap: 16px; padding: 28px 32px; align-items: center; }
.source div { flex: 1; }
.source h2 { font-weight: 620; font-size: 19px; letter-spacing: -.02em; }
.source p { font-size: 14px; margin-top: 4px; }
.source a { display: inline-flex; align-items: center; gap: 7px; border: 1px solid var(--line); background: var(--panel); box-shadow: var(--shadow); padding: 9px 13px; border-radius: 8px; font-size: 14px; font-weight: 550; transition: background-color .15s var(--ease-out), border-color .15s var(--ease-out), transform .12s var(--ease-out); }
.source a:hover { background: var(--hover); color: var(--ink); }
.source a:active { transform: scale(0.98); }
.source svg { width: 15px; }
@media (max-width: 870px) {
  .guides { gap: 12px; }
  .guides a { padding: 17px; }
}
@media (max-width: 760px) {
  .info { width: min(89%,540px); padding-bottom: 42px; }
  .intro { margin: 12px auto 22px; font-size: 15px; }
  .guides, .faq { grid-template-columns: 1fr; }
  .guides a { display: grid; grid-template-columns: auto 1fr; gap: 3px 14px; }
  .symbol { grid-row: span 2; }
  h3 { margin: 0; font-size: 17px; }
  .guides p { font-size: 14px; }
  .faq { padding: 38px 0 48px; gap: 13px; margin-top: 48px; }
  nav { margin-top: 10px; }
  .source { padding: 22px; flex-wrap: wrap; gap: 18px 10px; }
  .source div { flex: 1 0 79%; }
  .source img { width: 27px; }
  .source a { font-size: 13px; }
}
</style>
