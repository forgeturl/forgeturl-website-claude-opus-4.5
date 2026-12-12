<template>
  <header class="board-banner">
    <div class="board-title" @pointerdown="beginEdit" @pointerleave="cancelEdit" @pointerup="cancelEdit"
      @pointercancel="cancelEdit" @touchmove.passive="cancelEdit">
      <h1>{{ page.title || t('space.unnamedPage') }}
        <button v-if="editable" class="icon-control" type="button" :title="t('modal.editPageInfo')"
          @pointerdown.stop @click="emit('edit')"><PencilSquareIcon /></button>
      </h1>
      <p v-if="page.brief">{{ page.brief }}</p>
      <button v-else-if="editable" class="brief" @pointerdown.stop @click="emit('edit')">{{ t('page.addDescription') }}</button>
    </div>
  </header>

  <div class="board-toolbar">
    <BookmarkSearch v-model="query" :placeholder="t('page.searchPlaceholder')" :short-placeholder="t('home.quickSearch')" />
    <Popover v-if="options.length || sublink" class="relative">
      <PopoverButton as="template"><button type="button" class="sublink-filter" :class="{ active: sublink }" :title="t('modal.subLinks')">
        <SparklesIcon class="size-5" /><span v-if="sublink">{{ sublink }}</span><ChevronDownIcon class="size-3" />
      </button></PopoverButton>
      <PopoverPanel v-slot="{ close }"><div class="filter-options">
        <p>{{ t('modal.subLinks') }}</p>
        <button v-if="sublink" @click="sublink = ''; close()">{{ t('page.clearFilter') }}</button>
        <button v-for="item in options" :key="item.title" :aria-pressed="sublink === item.title" @click="sublink = item.title; close()">
          <span class="truncate">{{ item.title }}</span> <span>{{ item.count }}</span>
        </button>
      </div></PopoverPanel>
    </Popover>
    <ViewSwitch v-model="compact" />
    <div class="board-actions">
      <slot />
      <button v-if="shareable" class="board-action" @click="emit('share')">
        <ShareIcon />{{ t('page.share') }}
      </button>
      <button v-if="editable" class="board-action" @click="emit('collection')">
        <FolderPlusIcon />{{ t('page.collection') }}
      </button>
      <button v-if="editable" class="board-action primary" @click="emit('link')">
        <PlusIcon />{{ t('modal.addLink') }}
      </button>
    </div>
  </div>

  <section v-if="noResults" class="board-empty" role="status">
    <MagnifyingGlassIcon />
    <p>{{ t('page.noMatchingLinks') }}</p>
    <button class="btn btn-secondary" @click="query = ''; sublink = ''">{{ t('page.clearFilter') }}</button>
  </section>
  <section v-else-if="!collections.length" class="board-empty">
    <BookmarkSquareIcon />
    <h2>{{ t('collection.noLinksYet') }}</h2>
    <template v-if="editable">
      <p>{{ t('home.empty') }}</p>
      <button class="board-action primary" @click="emit('link')"><PlusIcon />{{ t('modal.addLink') }}</button>
    </template>
  </section>
</template>

<script setup>
import { computed, onUnmounted } from 'vue'
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'
import { BookmarkSquareIcon, ChevronDownIcon, FolderPlusIcon, MagnifyingGlassIcon, PencilSquareIcon, PlusIcon, ShareIcon, SparklesIcon } from '@heroicons/vue/24/outline'
import { useI18n } from 'vue-i18n'
import { matchesBookmark, sublinkOptions } from '@/utils/bookmarkSearch'
import BookmarkSearch from './BookmarkSearch.vue'
import ViewSwitch from './ViewSwitch.vue'

const { t } = useI18n()
const props = defineProps({
  page: { type: Object, required: true },
  collections: { type: Array, required: true },
  editable: Boolean,
  shareable: Boolean,
})
const emit = defineEmits(['share', 'link', 'collection', 'edit'])
const query = defineModel('query', { type: String, required: true })
const sublink = defineModel('sublink', { type: String, required: true })
const compact = defineModel('compact', { type: Boolean, required: true })
const options = computed(() => sublinkOptions(props.collections))
const noResults = computed(() => (query.value || sublink.value) &&
  !props.collections.some(group => group.links?.some(link => matchesBookmark(link, query.value, sublink.value))))

let timer
function cancelEdit() { clearTimeout(timer) }
function beginEdit(event) {
  if (props.editable && event.button === 0) timer = setTimeout(() => emit('edit'), 500)
}
onUnmounted(cancelEdit)
</script>

<style>
.board { max-width: 1580px; margin: 0 auto; position: relative; padding: clamp(22px, 2.25vw, 44px); }
.collections-grid { display: grid; gap: 18px; grid-template-columns: repeat(3, minmax(0, 1fr)); }
@media (max-width: 1160px) { .collections-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (min-width: 768px) and (max-width: 875px), (max-width: 660px) { .collections-grid { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 767px) { .board { padding: 16px; } .collections-grid { gap: 14px; } }
</style>

<style scoped>
.board-banner {
  position: relative; isolation: isolate; border-radius: 18px; overflow: hidden; min-height: 142px; display: flex;
  align-items: center; background: var(--mist); padding: 24px 32px; box-shadow: inset 0 0 0 1px #123b3010;
}
.board-banner::before {
  content: ''; z-index: -1; position: absolute; inset: 0 0 0 auto; width: 69%;
  background: var(--landscape) right 65% / cover no-repeat;
  mask-image: linear-gradient(90deg, transparent 0%, #000 65%);
}
.board-title { width: fit-content; max-width: 60%; overflow-wrap: anywhere; user-select: none; }
h1 { font-size: clamp(24px, 2.15vw, 34px); line-height: 1.3; font-weight: 700; letter-spacing: -.035em; }
h1 button { vertical-align: middle; }
h1 button svg { width: 17px; height: 17px; }
.board-title p, .brief { margin-top: 7px; color: var(--muted); font-size: 14px; line-height: 1.6; }
.brief:hover { color: var(--accent); }
.board-toolbar { display: flex; align-items: center; gap: 10px; margin: 24px 0 20px; }
.bookmark-search { flex: 1; max-width: 440px; }
.board-actions { flex: none; display: flex; flex-wrap: wrap; gap: 10px; margin-left: auto; }
.board-actions:empty { display: none; }
.sublink-filter, .board-action {
  display: inline-flex; justify-content: center; align-items: center; gap: 8px; padding: 0 16px;
  height: 42px; font-size: 14px; font-weight: 550; background: var(--panel); border: 1px solid var(--line);
  color: var(--ink); border-radius: 11px; box-shadow: 0 1px 2px #14232609; transition: background .18s, color .18s;
}
.board-action svg { width: 18px; height: 18px; stroke-width: 1.8; flex: none; }
.sublink-filter { color: var(--muted); gap: 4px; padding: 0 10px; }
.sublink-filter span { display: block; max-width: 80px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sublink-filter:hover, .sublink-filter.active, .board-action:hover { color: var(--accent); background: var(--tint); }
.primary { color: #fff; background: #08735d; border-color: transparent; }
.primary:hover { background: #075d4d; color: #fff; }
.dark .primary { background: var(--accent); color: #092b26; }
.filter-options { position: absolute; top: calc(100% + 6px); right: 0; width: 210px; max-height: 240px; overflow: auto; padding: 5px; border: 1px solid var(--line); border-radius: 12px; background: var(--panel); box-shadow: 0 12px 40px #02151220; z-index: 16; }
.filter-options p { font-size: 12px; color: var(--muted); padding: 6px 10px; }
.filter-options button { display: flex; justify-content: space-between; width: 100%; padding: 9px 10px; font-size: 14px; border-radius: 7px; }
.filter-options button:hover, .filter-options button[aria-pressed=true] { background: var(--tint); color: var(--accent); }
.board-empty { display: flex; flex-direction: column; align-items: center; padding: 64px 16px; gap: 12px; border-radius: 16px; border: 1px dashed var(--line); background: var(--panel); text-align: center; }
.board-empty > svg { width: 42px; color: var(--accent); }
.board-empty h2 { font-weight: 650; font-size: 20px; }
.board-empty p { font-size: 15px; color: var(--muted); margin-bottom: 6px; }
@media (max-width: 1150px) {
  .board-toolbar { flex-wrap: wrap; }
  .bookmark-search { max-width: none; flex-basis: 190px; }
  .board-actions { max-width: 100%; }
}
@media (max-width: 960px) {
  .board-banner { padding: 20px; min-height: 124px; }
  .board-actions { width: 100%; }
  .board-toolbar { margin-block: 16px; }
  .board-action { flex: 1 1 auto; padding-inline: 10px; }
}
@media (max-width: 660px) {
  .board-title { max-width: 77%; }
  .board-title p, .brief { max-width: 82%; margin-top: 5px; font-size: 13px; }
  .board-banner { min-height: 120px; padding: 18px; }
  .board-banner::before { background-position: 96% bottom; width: 55%; mask-image: linear-gradient(90deg, transparent, #000 92%); }
  .board-actions, .board-toolbar { gap: 8px; }
  .board-action { font-size: 14px; gap: 6px; padding-inline: 8px; }
  .bookmark-search { flex-basis: 90px; }
  .sublink-filter span { max-width: 46px; }
  .sublink-filter { padding-inline: 8px; }
  .filter-options { right: -40px; }
}
@media (max-width: 360px) { .sublink-filter span { max-width: 28px; } .bookmark-search { flex-basis: 70px; } }
</style>
