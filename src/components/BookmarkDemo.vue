<template>
  <section class="demo" ref="panel" :aria-label="t('home.samples')">
    <div class="demo-bar">
      <h2>{{ t('home.samples') }}</h2>
      <BookmarkSearch ref="search" v-model="query" :placeholder="t('home.quickSearch')" />
      <ViewSwitch v-model="compact" />
    </div>
    <div v-if="filtered.length" class="demo-grid" :class="{ compact }">
      <section v-for="group in filtered" :key="group.name" class="demo-column">
        <h3>
          <FolderIcon class="size-[18px]" />
          {{ t('home.' + group.name) }}
          <span>{{ group.items.length }}</span>
        </h3>
        <a data-bookmark v-for="[name, host] in group.items" :key="host" :href="'https://' + host"
          target="_blank" rel="noopener noreferrer" :title="host" :aria-label="name">
          <SiteMark :title="name" :url="'https://' + host" />
          {{ name }}
          <span class="host" aria-hidden="true">{{ host }}</span><ArrowUpRightIcon class="size-4" />
        </a>
      </section>
    </div>
    <p v-else role="status" class="empty">{{ t('page.noMatchingLinks') }}</p>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowUpRightIcon, FolderIcon } from '@heroicons/vue/24/outline'
import BookmarkSearch from './BookmarkSearch.vue'
import SiteMark from './SiteMark.vue'
import ViewSwitch from './ViewSwitch.vue'

const { t } = useI18n()
const panel = ref(null)
const search = ref(null)
const query = ref('')
const compact = ref(false)
const examples = [
  { name: 'design', items: [
    ['Figma', 'figma.com'], ['Dribbble', 'dribbble.com'], ['Framer', 'framer.com'], ['Google Fonts', 'fonts.google.com'],
  ] },
  { name: 'development', items: [
    ['GitHub', 'github.com'], ['Vercel', 'vercel.com'], ['Vue.js', 'vuejs.org'], ['Tailwind CSS', 'tailwindcss.com'],
  ] },
  { name: 'productivity', items: [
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
.demo { scroll-margin-top: 74px; }
.demo-bar, h3, a { display: flex; align-items: center; }
.demo-bar { gap: 12px; margin-bottom: 16px; }
h2 { font-size: 16px; font-weight: 600; letter-spacing: -.02em; margin-right: auto; }
.bookmark-search { width: min(380px, 46%); background: var(--canvas); }
.demo-grid { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 16px; }
.demo-column { border: 1px solid var(--line); background: var(--panel); padding: 0 17px 12px; border-radius: 11px; }
h3 { gap: 9px; font-weight: 620; font-size: 15px; padding: 14px 0; margin-bottom: 5px; border-bottom: 1px solid var(--line); }
h3 svg, h3 span { color: var(--muted); }
h3 span { font-weight: 450; font-size: 12px; }
a { gap: 10px; min-height: 41px; padding: 6px; margin: 0 -6px; font-size: 14px; font-weight: 450; border-radius: 6px; }
.host { margin-left: auto; font-size: 12px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; }
a svg { margin-left: auto; display: none; }
a:hover, a:focus-visible { background: var(--canvas); color: var(--accent); }
a:is(:hover, :focus-visible) .host, .compact a svg, .compact .host { display: none; }
a:is(:hover, :focus-visible) svg { display: block; }
.compact .demo-column { display: flex; flex-wrap: wrap; align-content: flex-start; gap: 2px 14px; }
.compact h3 { width: 100%; }
.compact a { font-size: 13px; gap: 6px; min-height: 34px; }
.empty { text-align: center; color: var(--muted); padding: 60px 0; }
@media (max-width: 960px) {
  .demo-column { padding-inline: 12px; }
  .host { display: none; }
}
@media (max-width: 680px) {
  .demo-bar { gap: 10px; margin-bottom: 12px; }
  h2 { position: absolute; clip-path: inset(50%); }
  .bookmark-search { flex: 1; }
  .demo-grid { grid-template-columns: 1fr; gap: 12px; }
  .demo-column { padding: 0 14px 6px; }
  h3 { padding: 11px 0; margin-bottom: 2px; }
  .host { display: inline; }
  a, .compact a { min-height: 44px; }
}
</style>
