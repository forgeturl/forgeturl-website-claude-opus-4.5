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
    <Popover v-if="options.length || sublink" class="relative" v-slot="{ open }">
      <PopoverButton as="template"><button type="button" class="sublink-filter" :class="{ active: sublink }" :title="t('modal.subLinks')">
        <FunnelIcon class="size-5" /><span v-if="sublink">{{ sublink }}</span><ChevronDownIcon class="size-3 transition-transform duration-200" :class="open ? 'rotate-180' : ''" />
      </button></PopoverButton>
      <PopoverPanel v-slot="{ close }"><div class="filter-options">
        <p>{{ t('modal.subLinks') }}</p>
        <button v-if="sublink" @click="sublink = ''; close()">{{ t('page.clearFilter') }}</button>
        <button v-for="item in options" :key="item.title" :aria-pressed="sublink === item.title" @click="sublink = item.title; close()">
          <span class="truncate">{{ item.title }}</span> <span>{{ item.count }}</span>
        </button>
      </div></PopoverPanel>
    </Popover>
    <FolderStyleSwitch v-model="folderStyle" />
    <ViewSwitch v-model="compact" />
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
import { BookmarkSquareIcon, ChevronDownIcon, FolderPlusIcon, MagnifyingGlassIcon, PencilSquareIcon, PlusIcon, ShareIcon, FunnelIcon } from '@heroicons/vue/24/outline'
import { useI18n } from 'vue-i18n'
import { matchesBookmark, sublinkOptions } from '@/utils/bookmarkSearch'
import BookmarkSearch from './BookmarkSearch.vue'
import FolderStyleSwitch from './FolderStyleSwitch.vue'
import ViewSwitch from './ViewSwitch.vue'
import { DEFAULT_FOLDER_STYLE } from '@/utils/folderStyle'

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
.board { max-width: 1580px; margin: 0 auto; position: relative; padding: 26px clamp(20px, 2.4vw, 40px); }
.collections-grid { display: grid; gap: 16px; grid-template-columns: repeat(3, minmax(0, 1fr)); }
@media (max-width: 1160px) { .collections-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (min-width: 768px) and (max-width: 875px), (max-width: 660px) { .collections-grid { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 767px) { .board { padding: 14px; } .collections-grid { gap: 12px; } }
</style>

<style scoped>
.board-heading { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 3px 16px; }
.board-title { width: fit-content; max-width: 100%; overflow-wrap: anywhere; user-select: none; }
h1 { font-size: 25px; line-height: 1.3; font-weight: 680; letter-spacing: -.03em; }
h1 button { vertical-align: middle; width: 30px; height: 30px; }
h1 button svg { width: 16px; height: 16px; }
.board-heading > p { grid-column: 1/-1; color: var(--muted); font-size: 14px; overflow-wrap: anywhere; }
.board-toolbar { display: flex; align-items: center; gap: 10px; padding: 16px 0; background: var(--canvas); }
.workspace .board-toolbar { position: sticky; top: 0; z-index: 18; }
.bookmark-search { flex: 1; }
.board-actions { min-width: 0; display: flex; align-items: center; flex-wrap: wrap; gap: 8px; justify-content: flex-end; }
.board-actions:empty { display: none; }
.sublink-filter, .board-action {
  display: inline-flex; justify-content: center; align-items: center; gap: 6px; padding: 0 13px;
  min-height: 36px; font-size: 14px; font-weight: 500; background: var(--panel); border: 1px solid var(--line);
  color: var(--ink); border-radius: 8px; box-shadow: var(--shadow);
  transition: background-color .15s var(--ease-out), border-color .15s var(--ease-out), color .15s var(--ease-out), transform .12s var(--ease-out), box-shadow .15s var(--ease-out);
}
.board-action:active, .sublink-filter:active { transform: scale(0.97); }
.board-action svg { width: 17px; height: 17px; stroke-width: 1.7; flex: none; transition: transform .18s var(--ease-out); }
.board-action.primary:hover svg { transform: rotate(90deg); }
.sublink-filter { color: var(--muted); gap: 4px; padding: 0 8px; border-color: transparent; background: transparent; box-shadow: none; }
.sublink-filter span { display: block; max-width: 90px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.board-action:hover, .sublink-filter:hover { color: var(--ink); background: var(--hover); }
.sublink-filter.active { color: var(--accent); background: var(--tint); border-color: var(--line); }
.primary { color: var(--primary-fg); background: var(--primary); border-color: var(--primary); }
.primary:hover { background: var(--primary-hover); border-color: var(--primary-hover); color: var(--primary-fg); }
.filter-options { position: absolute; top: calc(100% + 6px); right: 0; width: 210px; max-height: 240px; overflow: auto; padding: 5px; border: 1px solid var(--line); border-radius: 10px; background: var(--panel); box-shadow: var(--shadow-md); z-index: 16; animation: popoverIn .16s var(--ease-out); }
.filter-options p { font-size: 12px; color: var(--muted); padding: 6px 10px; }
.filter-options button { display: flex; justify-content: space-between; width: 100%; padding: 8px 10px; font-size: 14px; border-radius: 6px; transition: background-color .12s var(--ease-out), color .12s var(--ease-out); }
.filter-options button:hover, .filter-options button[aria-pressed=true] { background: var(--tint); color: var(--accent); font-weight: 500; }
.board-empty { display: flex; flex-direction: column; align-items: center; padding: 64px 16px; gap: 12px; border-radius: 16px; border: 1px dashed var(--line); background: var(--panel); text-align: center; }
.board-empty > svg { width: 42px; color: var(--accent); }
.board-empty h2 { font-weight: 650; font-size: 20px; }
.board-empty p { font-size: 15px; color: var(--muted); margin-bottom: 6px; }
@media (max-width: 940px) {
  .board-heading { gap: 5px 8px; }
  .board-action:not(.primary) span { position: absolute; clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden; }
  .board-action:not(.primary) { padding: 0; width: 36px; background: transparent; border-color: transparent; }
  .board-action:not(.primary):hover { background: var(--hover); }
  .board-actions { gap: 3px; max-width: 48vw; }
  .board-action.primary { padding: 0 10px; margin-left: 4px; line-height: 1.2; }
}
@media (max-width: 767px) {
  h1 { font-size: 20px; }
  h1 button { width: 24px; height: 26px; }
  .board-heading > p { font-size: 13px; }
  .board-toolbar { padding: 12px 0; gap: 6px; }
  .workspace .board-toolbar { top: var(--mobile-bar-height); }
  .sublink-filter span { max-width: 50px; }
  .sublink-filter { padding: 0 5px; }
  .filter-options { right: -40px; }
}
@media (max-width: 460px) {
  .board-action.primary { font-size: 13px; gap: 3px; padding: 0 9px; }
  .board-actions { max-width: 49vw; gap: 1px; }
  .board-action:not(.primary) { width: 32px; }
  .board-action.primary { max-width: calc(49vw - 70px); overflow-wrap: anywhere; }
}
@media (max-width: 360px) {
  .sublink-filter span { max-width: 28px; }
  .board-action.primary svg { display: none; }
}
</style>
