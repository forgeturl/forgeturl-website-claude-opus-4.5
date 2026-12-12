<template>
  <section class="demo" ref="panel" :aria-label="t('home.samples')">
    <div class="demo-bar">
      <h2><BookmarkIcon class="size-6" /> {{ t('home.samples') }}</h2>
      <BookmarkSearch ref="search" v-model="query" :placeholder="t('home.quickSearch')" />
      <ViewSwitch v-model="compact" />
    </div>
    <div v-if="filtered.length" class="demo-grid" :class="{ compact }">
      <section v-for="group in filtered" :key="group.name" class="demo-column">
        <h3>
          <FolderIcon :class="group.color" class="size-5" />
          {{ t('home.' + group.name) }}
          <span>{{ group.items.length }}</span>
        </h3>
        <a v-for="[name, host] in group.items" :key="host" :href="'https://' + host"
          target="_blank" rel="noopener noreferrer" :title="host">
          <SiteMark :title="name" :url="'https://' + host" />
          {{ name }}
          <ArrowUpRightIcon class="size-4" />
        </a>
      </section>
    </div>
    <p v-else role="status" class="empty">{{ t('page.noMatchingLinks') }}</p>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { BookmarkIcon, FolderIcon } from '@heroicons/vue/24/solid'
import { ArrowUpRightIcon } from '@heroicons/vue/20/solid'
import BookmarkSearch from './BookmarkSearch.vue'
import SiteMark from './SiteMark.vue'
import ViewSwitch from './ViewSwitch.vue'

const { t } = useI18n()
const panel = ref(null)
const search = ref(null)
const query = ref('')
const compact = ref(false)
const examples = [
  { name: 'design', color: 'text-amber-500', items: [
    ['Figma', 'figma.com'], ['Dribbble', 'dribbble.com'], ['Framer', 'framer.com'], ['Google Fonts', 'fonts.google.com'],
  ] },
  { name: 'development', color: 'text-blue-500', items: [
    ['GitHub', 'github.com'], ['Vercel', 'vercel.com'], ['Vue.js', 'vuejs.org'], ['Tailwind CSS', 'tailwindcss.com'],
  ] },
  { name: 'productivity', color: 'text-emerald-500', items: [
    ['Notion', 'notion.so'], ['Google Drive', 'drive.google.com'], ['Slack', 'slack.com'], ['Linear', 'linear.app'],
  ] },
]
const filtered = computed(() => {
  const term = query.value.trim().toLowerCase()
  return examples.map(group => ({
    ...group,
    items: group.items.filter(item => item.some(value => value.toLowerCase().includes(term))),
  })).filter(group => group.items.length)
})
function explore() {
  search.value.focus()
  panel.value.scrollIntoView({ block: 'center' })
}
defineExpose({ explore })
</script>

<style scoped>
.demo {
  width: min(984px, 88%); margin: 0 auto; position: relative; z-index: 1; padding: 24px 30px 30px;
  border-radius: 22px; background: var(--panel); border: 1px solid var(--line);
  box-shadow: 0 0 0 6px #ffffff42, 0 24px 65px -25px #082e2960, 0 3px 12px #061c1d0d;
}
.dark .demo { box-shadow: 0 0 0 6px #a3e8d11f, 0 24px 65px -25px #0009; }
.demo-bar, h2, h3, a { display: flex; align-items: center; }
.demo-bar { gap: 12px; padding-bottom: 18px; border-bottom: 1px solid var(--line); }
h2 { gap: 9px; font-size: 20px; font-weight: 700; letter-spacing: -.03em; margin-right: auto; }
h2 svg { color: var(--accent); }
.bookmark-search { width: 35%; min-height: 39px; background: var(--canvas); }
.demo-grid { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); margin-top: 22px; }
.demo-column { padding-inline: 28px; }
.demo-column:not(:first-child) { border-left: 1px solid var(--line); }
.demo-column:first-child { padding-left: 2px; }
.demo-column:last-child { padding-right: 2px; }
h3 { gap: 9px; font-weight: 650; font-size: 15px; margin-bottom: 10px; }
h3 span { font-weight: 500; font-size: 12px; color: var(--muted); }
a { gap: 10px; padding: 9px 8px; margin: 0 -8px; font-size: 15px; font-weight: 500; border-radius: 8px; }
a svg { margin-left: auto; color: var(--muted); opacity: .5; }
a:hover { background: var(--tint); color: var(--accent); }
a:hover svg { opacity: 1; color: inherit; }
.compact .demo-column { display: flex; flex-wrap: wrap; gap: 4px 14px; }
.compact h3 { width: 100%; }
.compact a { font-size: 13px; column-gap: 5px; padding-block: 5px; }
.compact a svg { display: none; }
.empty { text-align: center; color: var(--muted); padding: 60px 0; }
@media (max-width: 850px) { .demo { width: 93%; padding: 20px; } .demo-column { padding-inline: 15px; } }
@media (max-width: 680px) {
  .demo { width: calc(100% - 32px); padding: 16px 20px; border-radius: 18px; }
  .demo-bar { flex-wrap: wrap; gap: 12px; padding-bottom: 16px; }
  h2 { font-size: 17px; flex: 1; }
  .bookmark-search { order: 1; width: 100%; min-height: 42px; }
  .demo-grid { grid-template-columns: 1fr; gap: 14px; margin-top: 16px; }
  .demo-column { padding: 0; }
  .demo-column:not(:first-child) { border-left: 0; border-top: 1px solid var(--line); padding-top: 16px; }
  a { min-height: 44px; }
}
</style>
