<template>
  <section class="demo" id="demo" ref="panel" :aria-label="t('home.samples')">
    <div class="demo-bar">
      <div class="boards" role="group" :aria-label="t('home.samples')">
        <button v-for="(board, index) in boards" :key="board.name" type="button"
          :aria-pressed="active === index" @click="changeBoard(index)">
          <span v-if="active === index" class="board-marker" aria-hidden="true"></span>
          <component :is="board.icon" aria-hidden="true" /> {{ t('home.' + board.name) }}
        </button>
      </div>
      <BookmarkSearch ref="search" v-model="query" :placeholder="t('home.demoSearch')" />
      <ViewSwitch v-model="compact" />
    </div>
    <div v-if="filtered.length" :key="boards[active].name" class="demo-grid" :class="{ compact }">
      <section v-for="{ name, items, color } in filtered" :key="name" class="demo-column" :class="color">
        <h3>
          <button type="button" :aria-expanded="!collapsed.has(name)" @click="toggle(name)">
            <svg viewBox="0 0 24 22" class="folder" aria-hidden="true">
              <path d="M1 5a3 3 0 013-3h5l3.2 3H20a3 3 0 013 3v9a3 3 0 01-3 3H4a3 3 0 01-3-3Z"/>
              <path d="M4 7h16a3 3 0 013 3v7a3 3 0 01-3 3H4a3 3 0 01-3-3v-7a3 3 0 013-3" fill="white" fill-opacity=".24" />
            </svg>
            {{ t('home.' + name) }} <span>{{ items.length }}</span>
            <ChevronDownIcon aria-hidden="true" class="fold" />
          </button>
        </h3>
        <div v-show="!collapsed.has(name)" class="links">
          <a data-bookmark v-for="item in items" :key="item.url" :href="item.url"
            target="_blank" rel="noopener noreferrer" :title="item.url" :aria-label="item.title">
            <SiteMark :title="item.title" :url="item.url" />
            {{ item.title }}
            <span class="host" aria-hidden="true">{{ item.host }}</span><ArrowUpRightIcon />
          </a>
        </div>
      </section>
    </div>
    <div v-else class="empty" role="status">
      <MagnifyingGlassIcon class="size-7" />
      <p>{{ t('page.noMatchingLinks') }}</p>
      <button @click="explore">{{ t('modal.clear') }}</button>
    </div>
  </section>
</template>

<script setup>
import { computed, nextTick, onBeforeUpdate, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowUpRightIcon, BookOpenIcon, ChevronDownIcon, CodeBracketIcon, MagnifyingGlassIcon, Squares2X2Icon } from '@heroicons/vue/24/outline'
import BookmarkSearch from './BookmarkSearch.vue'
import SiteMark from './SiteMark.vue'
import ViewSwitch from './ViewSwitch.vue'
import { matchesBookmark } from '@/utils/bookmarkSearch'

const { t } = useI18n()
const panel = ref(null)
const search = ref(null)
const query = ref('')
const compact = ref(false)
const active = ref(0)
const collapsed = ref(new Set())
const boards = [
  { name: 'tools', icon: Squares2X2Icon, groups: {
    design: [['Figma', 'figma.com'], ['Dribbble', 'dribbble.com'], ['Framer', 'framer.com'], ['Google Fonts', 'fonts.google.com']],
    development: [['GitHub', 'github.com'], ['Vercel', 'vercel.com'], ['Vue.js', 'vuejs.org'], ['Tailwind CSS', 'tailwindcss.com']],
    productivity: [['Notion', 'notion.so'], ['Google Drive', 'drive.google.com'], ['Slack', 'slack.com'], ['Linear', 'linear.app']],
  } },
  { name: 'daily', icon: BookOpenIcon, groups: {
    planning: [['Gmail', 'mail.google.com'], ['Google Calendar', 'calendar.google.com'], ['Todoist', 'todoist.com']],
    media: [['YouTube', 'youtube.com'], ['Spotify', 'open.spotify.com'], ['YouTube Music', 'music.youtube.com']],
    cloud: [['Google Drive', 'drive.google.com'], ['Dropbox', 'dropbox.com'], ['Notion', 'notion.so']],
  } },
  { name: 'learn', icon: CodeBracketIcon, groups: {
    docs: [['GitHub Docs', 'docs.github.com'], ['Vercel Docs', 'vercel.com/docs'], ['Cloudflare Docs', 'developers.cloudflare.com']],
    community: [['Stack Overflow', 'stackoverflow.com'], ['CodePen', 'codepen.io'], ['Reddit', 'reddit.com/r/webdev/']],
    frameworks: [['React', 'react.dev/learn'], ['Vue.js', 'vuejs.org/guide/'], ['Tailwind CSS', 'tailwindcss.com/docs']],
  } },
]
const filtered = computed(() => {
  const term = query.value.trim()
  const { groups } = boards[active.value]
  return Object.entries(groups).map(([name, links], i) => {
    const tags = [t('home.' + name), name]
    const items = links.map(([title, path]) => ({ title, host: path.split('/')[0], url: 'https://' + path, tags }))
    return { name, color: ['blue', 'violet', 'amber'][i], items: items.filter(link => matchesBookmark(link, term)) }
  }).filter(group => group.items.length)
})
watch(query, () => collapsed.value.clear())

// Release the temporary height before a new search, layout or board is rendered.
let resize
onBeforeUpdate(() => resize?.cancel())

async function changeBoard(index) {
  const direction = Math.sign(index - active.value)
  const animate = direction && panel.value.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // Measure the marker in flight so a second click can redirect it immediately.
  const from = animate && panel.value.querySelector('.board-marker').getBoundingClientRect()
  const height = animate && panel.value.getBoundingClientRect().height
  active.value = index
  query.value = ''
  collapsed.value.clear()
  if (!animate) return

  await nextTick()
  if (!panel.value || active.value !== index) return
  const marker = panel.value.querySelector('.board-marker')
  const to = marker.getBoundingClientRect()
  const newHeight = panel.value.getBoundingClientRect().height
  const spring = 'cubic-bezier(.2,.88,.28,1.14)'
  marker.animate([
    { transform: `translateX(${from.left - to.left}px) scaleX(${from.width / to.width})` },
    { transform: 'none' }
  ], { duration: 340, easing: spring })
  marker.parentElement.querySelector('svg').animate([
    { transform: 'scale(.8)' },
    { transform: `translateY(-3px) rotate(${-14 * direction}deg) scale(1.16)`, offset: .38 },
    { transform: 'none' }
  ], { duration: 370, easing: 'ease-out' })

  if (height !== newHeight) {
    resize = panel.value.animate({ height: [height + 'px', newHeight + 'px'], overflow: ['clip', 'clip'] },
      { duration: 320, easing: 'cubic-bezier(.25,.75,.25,1)' })
  }
  const columns = [...panel.value.querySelectorAll('.demo-column')]
  const stacked = window.matchMedia('(max-width: 760px)').matches
  if (direction < 0 && !stacked) columns.reverse()
  columns.forEach((column, i) => {
    const delay = i * 45
    column.animate([
      { opacity: .08, transform: `translate(${direction * (stacked ? 14 : 26)}px, 7px) scale(.975)` },
      { opacity: 1, transform: 'none' }
    ], { duration: 350, delay, fill: 'backwards', easing: spring })
    column.querySelector('.folder').animate([
      { transform: 'scale(.85)' },
      { transform: `rotate(${-12 * direction}deg) scale(1.16)` },
      { transform: 'none' }
    ], { duration: 300, delay: delay + 55, easing: 'ease-out' })
  })
}
function toggle(name) {
  if (collapsed.value.has(name)) collapsed.value.delete(name)
  else collapsed.value.add(name)
}
function explore() {
  query.value = ''
  collapsed.value.clear()
  search.value.focus()
  panel.value.scrollIntoView({
    block: panel.value.offsetHeight > window.innerHeight - 150 ? 'start' : 'center',
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  })
}
defineExpose({ explore })
</script>

<style scoped>
.demo {
  width: min(1096px, 88%); margin: 0 auto; padding: 0 25px 25px;
  background: var(--panel); border: 1px solid var(--line);
  border-radius: 16px; box-shadow: 0 0 0 6px rgb(255 255 255 / 0.7), 0 0 0 7px rgb(24 24 27 / 0.06), 0 18px 40px -12px rgb(0 0 0 / 0.1), 0 2px 6px rgb(0 0 0 / 0.04);
}
:global(.dark .demo) { box-shadow: 0 0 0 7px #ffffff09, 0 0 0 8px #ffffff10, 0 18px 50px #0003; }
.demo-bar, .boards, .boards button, h3 button, .links a { display: flex; align-items: center; }
.demo-bar { gap: 14px; padding: 20px 0; }
.boards { gap: 6px; margin-right: auto; isolation: isolate; }
.boards button { position: relative; font-size: 14px; font-weight: 550; color: var(--muted); gap: 7px; padding: 10px 13px; border-radius: 9px; line-height: 1.3; }
.boards button[aria-pressed=true] { color: var(--accent); font-weight: 620; }
.board-marker { position: absolute; inset: 0; border-radius: inherit; background: var(--tint); z-index: -1; transform-origin: left center; pointer-events: none; }
.boards button:hover { color: var(--accent); }
@media (prefers-reduced-motion: reduce) {
  .demo * { transition-property: none; }
}
@media (prefers-reduced-motion: no-preference) {
  .boards button:active svg { scale: .9; }
  .boards button { transition: color .18s; }
  .boards svg { transition: scale .13s; }
  .fold { transition: transform .2s; }
}
.boards svg { width: 18px; flex: none; stroke-width: 1.8; }
.bookmark-search { width: min(310px, 30%); background: var(--surface); border-color: var(--line); border-radius: 8px; }
.bookmark-search:focus-within { border-color: var(--accent); background: var(--panel); }
.demo-grid { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 18px; align-items: start; }
.demo-column { border: 1px solid var(--line); border-radius: 12px; background: var(--panel); padding: 0 17px; }
h3 button { gap: 9px; width: 100%; font-weight: 620; font-size: 15px; min-height: 52px; letter-spacing: -.02em; }
.folder { transform-origin: 50% 80%; width: 21px; fill: #3676fc; }
.violet .folder { fill: #885bee; }
.amber .folder { fill: #ef9a17; }
h3 span { color: var(--muted); font-size: 12px; font-weight: 500; }
.fold { margin-left: auto; width: 16px; color: var(--muted); }
button[aria-expanded=false] .fold { transform: rotate(-90deg); }
.links { padding: 7px 0 10px; border-top: 1px solid var(--line); }
.links a { min-height: 42px; padding: 6px; margin: 0 -6px; gap: 11px; font-weight: 500; font-size: 14px; border-radius: 7px; }
.links a:is(:hover, :focus-visible) { background: var(--hover); color: var(--ink); }
.host { color: var(--muted); margin-left: auto; font-weight: 400; font-size: 12px; text-overflow: ellipsis; white-space: nowrap; overflow: hidden; }
.links a svg { display: none; margin-left: auto; width: 16px; }
.links a:is(:hover, :focus-visible) .host, .compact .host { display: none; }
.links a:is(:hover, :focus-visible) svg { display: block; }
.compact .links { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 4px; }
.compact a { min-height: 38px; font-size: 13px; gap: 6px; margin: 0; padding-inline: 2px; }
.compact a:is(:hover, :focus-visible) svg { display: none; }
.empty { text-align: center; color: var(--muted); display: grid; place-items: center; align-content: center; gap: 9px; padding: 52px 0; min-height: 240px; }
.empty button { color: var(--accent); font-weight: 550; }
@media (max-width: 1100px) {
  .demo { padding-inline: 16px; width: 92%; padding-bottom: 16px; }
  .demo-grid { gap: 12px; }
  .demo-column { padding: 0 13px; }
  .demo-bar { padding: 16px 0; }
  .boards { gap: 1px; }
  .boards button { padding-inline: 9px; }
  .host { display: none; }
}
@media (max-width: 910px) {
  .boards svg { display: none; }
  .demo-bar { gap: 8px; }
  .bookmark-search { width: 28%; }
  .compact .links { display: flex; flex-wrap: wrap; gap: 0 10px; }
}
@media (max-width: 760px) {
  .demo { padding: 14px; width: min(92%, 540px); border-radius: 16px; }
  .demo-bar { flex-wrap: wrap; gap: 12px 8px; padding: 0 0 13px; }
  .boards { width: 100%; justify-content: space-between; }
  .boards button { min-height: 38px; font-size: 13px; padding: 6px; flex: 1; justify-content: center; gap: 5px; }
  .boards svg { display: block; width: 16px; }
  .bookmark-search { flex: 1; min-height: 42px; }
  .demo-grid { grid-template-columns: 1fr; }
  h3 button { min-height: 47px; }
  .links a { min-height: 44px; }
  .links { padding: 3px 0 6px; }
  .host { display: inline; }
  .compact .links { display: grid; }
}
@media (max-width: 390px) {
  .demo { padding: 10px; width: 91%; }
  .boards button { padding-inline: 3px; }
}
@media (max-width: 365px) {
  .boards svg { display: none; }
  .host { font-size: 11px; }
  .boards button { font-size: 12px; overflow-wrap: anywhere; }
}
</style>
