<template>
  <div>
    <SiteHeader />
    <main>
      <article :lang="isZh ? 'zh-CN' : 'en'">
        <h1>{{ title }}</h1>
        <p class="date">
          {{ isZh ? '最后更新于' : 'Last updated on' }}
          <time datetime="2026-01-07">{{ isZh ? '2026 年 1 月 7 日' : 'January 7, 2026' }}</time>
        </p>
        <section v-for="section in sections" :key="section.title">
          <h2>{{ section.title }}</h2>
          <template v-for="(part, i) in section.parts" :key="i">
            <p v-if="typeof part === 'string'">{{ part }}</p>
            <h3 v-else-if="part.heading">{{ part.heading }}</h3>
            <ul v-else>
              <li v-for="item in part" :key="item">{{ item }}</li>
            </ul>
          </template>
        </section>
        <address>
          <strong>ForgetURL</strong>
          <p>{{ isZh ? '邮箱' : 'Email' }} <a :href="'mailto:' + email">{{ email }}</a></p>
          <p>{{ isZh ? '网站' : 'Website' }} <RouterLink :to="homeLink">https://forgeturl.com</RouterLink></p>
        </address>
      </article>
      <RouterLink class="back" :to="homeLink"><ArrowLeftIcon class="size-4" />{{ t('nav.home') }}</RouterLink>
    </main>
    <SiteFooter />
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { ArrowLeftIcon } from '@heroicons/vue/24/outline'
import { useLocale } from '@/composables/useLocale'
import SiteHeader from './SiteHeader.vue'
import SiteFooter from './SiteFooter.vue'

defineProps({ title: String, sections: Array, email: String })
const { isZh, homeLink } = useLocale()
const { t } = useI18n()
</script>

<style scoped>
main { max-width: 930px; margin: 0 auto; padding: clamp(22px,5vw,60px) 16px; }
article { padding: clamp(20px,5vw,48px); background: var(--panel); border: 1px solid var(--line); border-radius: 18px; box-shadow: var(--shadow); line-height: 1.8; }
h1, h2, h3 { font-weight: 650; letter-spacing: -.02em; line-height: 1.4; }
h1 { font-size: clamp(28px,4vw,36px); }
h2 { margin-top: 32px; font-size: 21px; }
h3 { margin-top: 20px; font-size: 17px; }
.date { color: var(--muted); font-size: 14px; }
p, ul { margin-top: 12px; color: color-mix(in srgb,var(--ink) 56%,var(--muted)); }
ul { list-style: disc; padding-left: 22px; }
li + li { margin-top: 5px; }
address { font-style: normal; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 18px; margin-top: 18px; overflow-wrap: anywhere; }
address p { margin-top: 4px; }
a { color: var(--accent); }
a:hover { text-decoration: underline; }
.back { display: inline-flex; align-items: center; gap: 8px; margin-top: 24px; }
</style>
