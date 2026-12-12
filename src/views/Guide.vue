<template>
  <div class="guide">
    <SiteHeader>
      <template #language>
        <RouterLink :to="translation" @click="rememberLocale(other)" :hreflang="other" :lang="other" class="language">
          <GlobeAltIcon /> {{ zh ? 'EN' : '中文' }}
        </RouterLink>
      </template>
      <RouterLink class="start" :to="start">{{ auth.isLoggedIn ? t('home.mySpace') : t('home.signIn') }}</RouterLink>
    </SiteHeader>
    <main>
      <article>
        <nav :aria-label="zh ? '页面位置' : 'Breadcrumb'">
          <RouterLink :to="home">ForgetURL</RouterLink><ChevronRightIcon />
          <RouterLink :to="{ ...home, hash: '#guides' }">{{ t('home.guides') }}</RouterLink>
        </nav>
        <h1>{{ guide.title }}</h1>
        <p class="answer">{{ content.answer }}</p>
        <h2>{{ content.stepsTitle }}</h2>
        <ol>
          <li v-for="[heading, detail] in content.steps" :key="heading">
            <h3>{{ heading }}</h3>
            <p>{{ detail }}</p>
          </li>
        </ol>
        <div v-if="guide.topic === 'import'" class="sources">
          <a :href="'https://support.google.com/chrome/answer/96816?hl=' + (zh ? 'zh-Hans' : 'en')" target="_blank" rel="noopener">{{ zh ? 'Chrome 导出说明' : 'Chrome export help' }} <ArrowUpRightIcon /></a>
          <a href="https://support.mozilla.org/en-US/kb/export-firefox-bookmarks-to-backup-or-transfer" target="_blank" rel="noopener">{{ zh ? 'Firefox 导出说明' : 'Firefox export help' }} <ArrowUpRightIcon /></a>
        </div>
        <h2>{{ content.tableTitle }}</h2>
        <table>
          <thead><tr><th v-for="label in content.columns" :key="label" scope="col">{{ label }}</th></tr></thead>
          <tbody>
            <tr v-for="[label, value] in content.rows" :key="label">
              <th scope="row">{{ label }}</th><td>{{ value }}</td>
            </tr>
          </tbody>
        </table>
        <h2>{{ content.tipTitle }}</h2>
        <p>{{ content.tip }}</p>
        <RouterLink class="start action" :to="start">
          {{ auth.isLoggedIn ? t('home.goToMySpace') : t('home.getStarted') }} <ArrowRightIcon />
        </RouterLink>
      </article>
      <aside>
        <h2>{{ t('home.guides') }}</h2>
        <RouterLink v-for="item in guidesFor(guide.locale)" :key="item.path" :to="pageLink(item.path)">
          {{ item.label }}<ChevronRightIcon />
        </RouterLink>
      </aside>
    </main>
    <SiteFooter />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowRightIcon, ArrowUpRightIcon, ChevronRightIcon, GlobeAltIcon } from '@heroicons/vue/20/solid'
import SiteHeader from '@/components/SiteHeader.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import { rememberLocale } from '@/i18n/locale'
import { useLocale } from '@/composables/useLocale'
import { useAuthStore } from '@/stores/auth'
import { guidePath, guidesFor } from '@/seo/guides'
import { guideContent } from '@/seo/guideContent'

const props = defineProps({ guide: { type: Object, required: true } })
const { t } = useI18n()
const auth = useAuthStore()
const zh = computed(() => props.guide.locale === 'zh-CN')
const other = computed(() => zh.value ? 'en' : 'zh-CN')
const translation = computed(() => guidePath(props.guide.topic, other.value))
const { homeLink: home, pageLink } = useLocale()
const start = computed(() => auth.isLoggedIn ? '/my' : { ...home.value, hash: '#login' })
const content = computed(() => guideContent[props.guide.locale][props.guide.topic])
</script>

<style scoped>
.guide { background: var(--panel); }
.language, .start, .sources a { display: inline-flex; gap: 6px; align-items: center; font-size: 14px; font-weight: 550; }
.language { color: var(--muted); font-size: 13px; padding: 7px; }
.start { background: var(--ink); color: var(--panel); padding: 8px 14px; border-radius: 9px; }
.start:hover { opacity: .85; }
main { display: grid; grid-template-columns: minmax(0, 1fr) 230px; align-items: start; width: min(1040px, 90%); margin: 0 auto; padding: 68px 0 90px; gap: 9%; }
nav { display: flex; align-items: center; font-size: 14px; font-weight: 550; color: var(--accent); gap: 9px; }
svg { width: 16px; height: 16px; flex: none; }
h1, h2, h3 { line-height: 1.3; text-wrap: balance; }
h1 { margin: 17px 0 20px; font-size: clamp(32px,3.1vw,45px); letter-spacing: -.04em; font-weight: 700; }
h2 { margin: 42px 0 15px; font-size: 24px; letter-spacing: -.025em; font-weight: 650; }
h3 { font-weight: 620; margin-bottom: 6px; font-size: 17px; }
p, td { color: color-mix(in srgb,var(--ink) 65%,var(--muted)); line-height: 1.8; }
.answer { font-size: 18px; }
ol { list-style: none; counter-reset: step; margin-top: 24px; }
li { counter-increment: step; padding-left: 43px; position: relative; margin-bottom: 22px; }
li::before { content: counter(step); position: absolute; top: -3px; left: 0; display: grid; place-items: center; width: 29px; height: 29px; border-radius: 9px; font-size: 14px; font-weight: 650; background: var(--tint); color: var(--accent); }
.sources { display: flex; flex-wrap: wrap; gap: 10px 20px; color: var(--accent); padding-left: 43px; }
nav a:hover, .sources a:hover { text-decoration: underline; }
table { width: 100%; border-collapse: separate; border-spacing: 0; border: 1px solid var(--line); border-radius: 12px; overflow: hidden; text-align: left; }
th, td { padding: 12px 16px; font-size: 15px; }
th { font-weight: 580; }
thead { background: var(--canvas); }
tbody :is(th, td) { border-top: 1px solid var(--line); }
th:first-child { width: 37%; }
.action { margin-top: 30px; min-height: 44px; padding-inline: 19px; background: var(--primary); color: white; }
aside { position: sticky; top: 115px; border-left: 1px solid var(--line); padding-left: 20px; }
aside h2 { font-size: 15px; margin: 0 12px 12px; }
aside a { display: flex; align-items: center; justify-content: space-between; margin-top: 4px; font-size: 14px; padding: 10px 12px; border-radius: 8px; color: var(--muted); }
aside a:hover, aside .router-link-active { color: var(--accent); background: var(--tint); }
@media (max-width: 900px) {
  main { grid-template-columns: 1fr; width: min(710px, 90%); padding: 35px 0 54px; gap: 48px; }
  h1 { font-size: 29px; } h2 { font-size: 21px; }
  .answer { font-size: 16px; }
  aside { position: static; padding: 30px 0 0; border: 0; border-top: 1px solid var(--line); }
  th, td { padding: 10px; font-size: 14px; overflow-wrap: anywhere; }
}
@media (max-width: 440px) {
  .start { padding: 8px 10px; font-size: 13px; }
  .language { padding: 4px; }
  .language svg { display: none; }
}
</style>
