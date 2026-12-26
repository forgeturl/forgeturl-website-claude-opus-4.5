<template>
  <header class="board-heading">
    <div class="board-title" @pointerdown="beginEdit" @pointerleave="cancelEdit" @pointerup="cancelEdit"
      @pointercancel="cancelEdit" @touchmove.passive="cancelEdit">
      <h1>{{ page.title || t('space.unnamedPage') }}
        <button v-if="editable" class="icon-control" type="button" :title="t('modal.editPageInfo')"
          @pointerdown.stop @click="emit('edit')"><PencilSquareIcon /></button>
      </h1>
    </div>
    <div class="board-actions">
      <slot />
      <button v-if="shareable" class="board-action" :title="t('page.share')" @click="emit('share')">
        <ShareIcon /><span>{{ t('page.share') }}</span>
      </button>
      <button
        v-if="editable"
        type="button"
        class="board-action"
        :class="{ 'is-organizing': organizing }"
        :aria-pressed="organizing"
        :title="organizing ? t('page.doneOrganizing') : t('page.organize')"
        @click="organizing = !organizing"
      >
        <CheckIcon v-if="organizing" />
        <WrenchScrewdriverIcon v-else />
        <span>{{ organizing ? t('page.doneOrganizing') : t('page.organize') }}</span>
      </button>
      <button v-if="editable" class="board-action" :title="t('page.collection')" @click="emit('collection')">
        <FolderPlusIcon /><span>{{ t('page.collection') }}</span>
      </button>
      <button v-if="editable" class="board-action primary" @click="emit('link')">
        <PlusIcon />{{ t('modal.addLink') }}
      </button>
    </div>
    <p v-if="page.brief">{{ page.brief }}</p>
  </header>

  <div class="board-toolbar">
    <BookmarkSearch v-model="query" :placeholder="t('page.searchPlaceholder')" :short-placeholder="t('home.quickSearch')" />
    <div v-if="options.length || sublink" class="sublink-bar" role="group" :aria-label="t('modal.subLinks')">
      <div class="sublink-pills-scroll">
        <button type="button" class="sublink-pill" :aria-pressed="!sublink" @click="sublink = ''">
          {{ t('page.allSublinks') }}
        </button>
        <button
          v-for="item in visibleSublinks"
          :key="item.title"
          type="button"
          class="sublink-pill"
          :aria-pressed="sublink === item.title"
          :title="item.title"
          @click="sublink = sublink === item.title ? '' : item.title"
        >
          <span class="pill-label">{{ item.title }}</span>
          <span v-if="sublink === item.title" class="pill-count">{{ activeMatchCount }}</span>
        </button>
      </div>
      <Popover v-if="overflowSublinks.length || activeOverflow" class="relative shrink-0" v-slot="{ open }">
        <PopoverButton as="template">
          <button type="button" class="sublink-pill sublink-more" :class="{ active: activeOverflow }" :title="t('page.moreSublinks')">
            <span class="pill-label">{{ activeOverflow ? sublink : t('page.moreSublinks') }}</span>
            <span v-if="activeOverflow" class="pill-count">{{ activeMatchCount }}</span>
            <ChevronDownIcon class="size-3 shrink-0 transition-transform duration-200" :class="open ? 'rotate-180' : ''" />
          </button>
        </PopoverButton>
        <PopoverPanel v-slot="{ close }">
          <div class="filter-options">
            <p>{{ t('modal.subLinks') }}</p>
            <button v-if="sublink" type="button" @click="sublink = ''; close()">{{ t('page.clearFilter') }}</button>
            <button
              v-for="item in overflowSublinks"
              :key="item.title"
              type="button"
              :aria-pressed="sublink === item.title"
              @click="sublink = item.title; close()"
            >
              <span class="truncate">{{ item.title }}</span>
              <span class="option-count">{{ item.count }}</span>
            </button>
          </div>
        </PopoverPanel>
      </Popover>
    </div>
    <div class="toolbar-controls">
      <BoardStyleSwitch v-model="boardStyle" />
      <BoardViewMenu v-model:compact="compact" v-model:folderStyle="folderStyle" />
    </div>
  </div>

  <div v-if="organizing && isFiltered" class="organize-notice" role="status">
    <span>{{ t('page.dragPaused') }}</span>
    <button type="button" @click="query = ''; sublink = ''">{{ t('page.clearFilter') }}</button>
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
import {
  BookmarkSquareIcon,
  CheckIcon,
  ChevronDownIcon,
  FolderPlusIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  PlusIcon,
  ShareIcon,
  WrenchScrewdriverIcon,
} from '@heroicons/vue/24/outline'
import { useI18n } from 'vue-i18n'
import { matchesBookmark, partitionSublinkOptions, sublinkOptions } from '@/utils/bookmarkSearch'
import { DEFAULT_BOARD_STYLE } from '@/utils/boardStyle'
import { DEFAULT_FOLDER_STYLE } from '@/utils/folderStyle'
import BookmarkSearch from './BookmarkSearch.vue'
import BoardStyleSwitch from './BoardStyleSwitch.vue'
import BoardViewMenu from './BoardViewMenu.vue'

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
const folderStyle = defineModel('folderStyle', { type: String, default: DEFAULT_FOLDER_STYLE })
const boardStyle = defineModel('boardStyle', { type: String, default: DEFAULT_BOARD_STYLE })
const organizing = defineModel('organizing', { type: Boolean, default: false })

const options = computed(() => sublinkOptions(props.collections))
const partitionedSublinks = computed(() => partitionSublinkOptions(options.value, 4))
const visibleSublinks = computed(() => partitionedSublinks.value.visible)
const overflowSublinks = computed(() => partitionedSublinks.value.overflow)
const activeOverflow = computed(() => Boolean(sublink.value && !visibleSublinks.value.some(item => item.title === sublink.value)))
const isFiltered = computed(() => Boolean(query.value.trim() || sublink.value))
const activeMatchCount = computed(() => {
  if (!sublink.value) return 0
  let count = 0
  for (const group of props.collections) {
    for (const link of group.links || []) {
      if (matchesBookmark(link, query.value, sublink.value)) count += 1
    }
  }
  return count
})
const noResults = computed(() => isFiltered.value &&
  !props.collections.some(group => group.links?.some(link => matchesBookmark(link, query.value, sublink.value))))

let timer
function cancelEdit() { clearTimeout(timer) }
function beginEdit(event) {
  if (props.editable && event.button === 0) timer = setTimeout(() => emit('edit'), 500)
}
onUnmounted(cancelEdit)
</script>

<style>
.board {
  max-width: 1840px;
  margin: 0 auto;
  position: relative;
  padding: 26px clamp(20px, 2.4vw, 40px);
  container-type: inline-size;
  container-name: board;
}
.board.style-card { --board-canvas: #f5f6f8; }
.dark .board.style-card { --board-canvas: #09090b; }
.board.borderless { --board-canvas: #fbfbfa; }
.dark .board.borderless { --board-canvas: #0b0b0d; }
.workspace:has(.board.style-card) main,
.board-page:has(.board.style-card) { background: #f5f6f8; }
.dark .workspace:has(.board.style-card) main,
.dark .board-page:has(.board.style-card) { background: #09090b; }
.workspace:has(.board.borderless) main,
.board-page:has(.board.borderless) { background: #fbfbfa; }
.dark .workspace:has(.board.borderless) main,
.dark .board-page:has(.board.borderless) { background: #0b0b0d; }
.board.borderless .bookmark-search {
  background: color-mix(in srgb, var(--ink) 4%, var(--board-canvas));
  border-color: color-mix(in srgb, var(--line) 85%, transparent);
  box-shadow: none;
}
.board.borderless .bookmark-search:focus-within {
  background: var(--panel);
  border-color: var(--ink);
}
.collections-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  column-gap: 16px;
  row-gap: 12px;
  grid-auto-rows: auto;
  align-items: start;
}
.borderless .collections-grid { column-gap: 32px; }
@container board (min-width: 760px) {
  .collections-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-auto-rows: 1px;
    row-gap: 0;
  }
}
@container board (min-width: 1140px) {
  .collections-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@container board (min-width: 1600px) {
  .collections-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
@media (max-width: 767px) {
  .board { padding: 14px; }
  .collections-grid { column-gap: 12px; }
}
</style>

<style scoped>
.board-heading { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 3px 16px; }
.board-title { width: fit-content; max-width: 100%; overflow-wrap: anywhere; user-select: none; }
h1 { font-size: 25px; line-height: 1.3; font-weight: 680; letter-spacing: -.03em; }
h1 button { vertical-align: middle; width: 30px; height: 30px; }
h1 button svg { width: 16px; height: 16px; }
.board-heading > p { grid-column: 1/-1; color: var(--muted); font-size: 14px; overflow-wrap: anywhere; }
.board-toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; padding: 14px 0 16px; background: var(--board-canvas, var(--canvas)); }
.workspace .board-toolbar { position: sticky; top: 0; z-index: 18; }
.bookmark-search { flex: 1 1 220px; }
.sublink-bar {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  min-height: 36px;
  padding: 2px;
  border-radius: 8px;
  background: var(--surface);
  border: 1px solid var(--line);
  max-width: 100%;
  flex: 0 1 auto;
}
.sublink-pills-scroll {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}
.sublink-pills-scroll::-webkit-scrollbar { display: none; }
.sublink-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 30px;
  padding: 0 10px;
  border-radius: 6px;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--muted);
  white-space: nowrap;
  flex: none;
  transition: background-color .14s var(--ease-out), color .14s var(--ease-out), box-shadow .14s var(--ease-out);
}
.sublink-pill:hover { color: var(--ink); background: color-mix(in srgb, var(--hover) 70%, transparent); }
.sublink-pill[aria-pressed=true],
.sublink-pill.active {
  background: var(--panel);
  color: var(--ink);
  box-shadow: var(--shadow);
}
.pill-label {
  display: block;
  max-width: 108px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pill-count {
  font-size: 11.5px;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  padding: 2px 5px;
  border-radius: 999px;
  background: var(--surface);
  color: var(--muted);
}
.toolbar-controls {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  flex: none;
}
.organize-notice {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--muted);
  font-size: 12.5px;
}
.organize-notice button {
  color: var(--ink);
  font-weight: 550;
  white-space: nowrap;
}
.organize-notice button:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.board-actions { min-width: 0; display: flex; align-items: center; flex-wrap: wrap; gap: 8px; justify-content: flex-end; }
.board-actions:empty { display: none; }
.board-action {
  display: inline-flex; justify-content: center; align-items: center; gap: 6px; padding: 0 13px;
  min-height: 36px; font-size: 14px; font-weight: 500; background: var(--panel); border: 1px solid var(--line);
  color: var(--ink); border-radius: 8px; box-shadow: var(--shadow);
  transition: background-color .15s var(--ease-out), border-color .15s var(--ease-out), color .15s var(--ease-out), transform .12s var(--ease-out), box-shadow .15s var(--ease-out);
}
.board-action:active, .sublink-pill:active { transform: scale(0.97); }
.board-action svg { width: 17px; height: 17px; stroke-width: 1.7; flex: none; transition: transform .18s var(--ease-out); }
.board-action.primary:hover svg { transform: rotate(90deg); }
.board-action:hover { color: var(--ink); background: var(--hover); }
.board-action.is-organizing {
  background: var(--tint);
  border-color: color-mix(in srgb, var(--ink) 28%, var(--line));
  color: var(--ink);
}
.primary { color: var(--primary-fg); background: var(--primary); border-color: var(--primary); }
.primary:hover { background: var(--primary-hover); border-color: var(--primary-hover); color: var(--primary-fg); }
.filter-options { position: absolute; top: calc(100% + 6px); right: 0; width: 210px; max-height: 240px; overflow: auto; padding: 5px; border: 1px solid var(--line); border-radius: 10px; background: var(--panel); box-shadow: var(--shadow-md); z-index: 26; animation: popoverIn .16s var(--ease-out); }
.filter-options p { font-size: 12px; color: var(--muted); padding: 6px 10px; }
.filter-options button { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; padding: 8px 10px; font-size: 13.5px; border-radius: 6px; transition: background-color .12s var(--ease-out), color .12s var(--ease-out); }
.filter-options button:hover, .filter-options button[aria-pressed=true] { background: var(--tint); color: var(--accent); font-weight: 500; }
.option-count { font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; flex: none; }
.board-empty { display: flex; flex-direction: column; align-items: center; padding: 64px 16px; gap: 12px; border-radius: 16px; border: 1px dashed var(--line); background: var(--panel); text-align: center; }
.board-empty > svg { width: 42px; color: var(--accent); }
.board-empty h2 { font-weight: 650; font-size: 20px; }
.board-empty p { font-size: 15px; color: var(--muted); margin-bottom: 6px; }
@media (max-width: 940px) {
  .board-heading { gap: 5px 8px; }
  .board-action:not(.primary) span { position: absolute; clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden; }
  .board-action:not(.primary) { padding: 0; width: 36px; background: transparent; border-color: transparent; box-shadow: none; }
  .board-action:not(.primary):hover { background: var(--hover); }
  .board-action.is-organizing { background: var(--tint); border-color: var(--line); }
  .board-actions { gap: 3px; max-width: 52vw; }
  .board-action.primary { padding: 0 10px; margin-left: 4px; line-height: 1.2; }
}
@media (max-width: 767px) {
  h1 { font-size: 20px; }
  h1 button { width: 24px; height: 26px; }
  .board-heading > p { font-size: 13px; }
  .board-toolbar { padding: 12px 0; gap: 8px; }
  .workspace .board-toolbar { top: var(--mobile-bar-height); }
  .sublink-bar { order: 3; width: 100%; justify-content: space-between; }
  .sublink-pills-scroll { flex: 1; }
  .pill-label { max-width: 84px; }
  .filter-options { right: 0; }
}
@media (max-width: 460px) {
  .board-action.primary { font-size: 13px; gap: 3px; padding: 0 9px; }
  .board-actions { max-width: 54vw; gap: 1px; }
  .board-action:not(.primary) { width: 32px; }
  .board-action.primary { max-width: calc(54vw - 98px); overflow-wrap: anywhere; }
  .toolbar-controls { gap: 6px; }
}
@media (max-width: 360px) {
  .board-action.primary svg { display: none; }
}
</style>
