<template>
  <div 
    v-show="!shouldHide"
    :data-link-collection="canEdit ? collection.__idx : undefined"
    @dragover="canEdit && $event.preventDefault()"
    class="collection group"
  >
    <header class="collection-head">
      <div :class="{ 'collection-drag-handle': canEdit }" :title="canEdit ? t('linkEditor.drag') : undefined">
        <FolderGlyph :style="folderStyle" :color="folderColor" class="folder" />
        <ArrowsPointingOutIcon v-if="canEdit" class="move" />
      </div>
      <h3 :title="collection.title || t('collection.unnamedCollection')"
        @mousedown="handleTitleMouseDown" @mouseup="handleTitleMouseUp" @mouseleave="handleTitleMouseLeave"
        @touchstart="handleTitleTouchStart" @touchend="handleTitleTouchEnd" @touchmove="handleTitleTouchMove">
        {{ collection.title || t('collection.unnamedCollection') }}
      </h3>
      <span class="link-count">{{ filteredLinksWithSublink.length }}</span>
      <div v-if="canEdit" class="collection-actions">
        <button type="button" class="icon-control" :title="transferLabel || t('collection.transferCollection')" @click="handleTransferCollection">
          <DocumentDuplicateIcon />
        </button>
        <button type="button" class="icon-control" :title="t('modal.editFolderName')" @click="openTitleModal">
          <PencilSquareIcon />
        </button>
        <button type="button" class="icon-control" :title="t('modal.addLink')" @click="emit('add-link')">
          <PlusIcon />
        </button>
      </div>
    </header>

    <!-- Links (Draggable in edit mode) -->
    <draggable
      v-if="canEdit"
      v-model="localLinks"
      :group="{ name: 'links', pull: true, put: ['links'] }"
      item-key="__idx"
      handle=".link-drag-handle"
      ghost-class="link-drop-indicator"
      chosen-class="link-dragging-source"
      :animation="0"
      :scroll="true"
      :scrollSensitivity="100"
      :scrollSpeed="80"
      :bubbleScroll="true"
      class="links-draggable bookmark-list"
      @add="handleLinksChange"
      @remove="handleLinksChange"
      @update="handleLinksChange"
      @start="handleDragStart"
      @end="handleDragEnd"
    >
      <template #item="{ element: link, index }">
        <LinkItem
          v-show="matchesBookmark(link, searchQuery, activeSublink)"
          :link="link"
          :data-link-key="link.__idx"
          :linkIndex="index"
          :canEdit="true"
          :searchQuery="searchQuery"
          :activeSublink="activeSublink"
          @edit="handleEditLink(index, link)"
        />
      </template>
      <!-- Empty State inside draggable for drop target -->
      <template #footer>
        <div 
          v-if="localLinks.length === 0" 
          class="empty-state-hint w-full text-center py-4 text-gray-400 dark:text-slate-500 text-sm"
        >
          {{ t('collection.dragLinksHere') }}
        </div>
      </template>
    </draggable>

    <!-- Links (Read-only) -->
    <div v-else class="bookmark-list">
      <LinkItem
        v-for="(link, linkIndex) in filteredLinksWithSublink"
        :key="linkIndex"
        :link="link"
        :linkIndex="linkIndex"
        :canEdit="false"
        :searchQuery="searchQuery"
        :activeSublink="activeSublink"
      />
      <!-- Empty State for read-only -->
      <div v-if="!filteredLinksWithSublink.length" class="empty-state-hint w-full text-center py-4 text-gray-400 dark:text-slate-500 text-sm">
        {{ t('collection.noLinksYet') }}
      </div>
    </div>

    <!-- Title Edit Modal -->
    <CollectionTitleModal
      v-model:show="showTitleModal"
      :title="collection.title"
      @save="handleSaveTitle"
    />

    <!-- Link Edit Modal -->
    <LinkEditModal
      v-model:show="showLinkModal"
      :link="editingLink"
      :draft-scope="`${pageKey}:${collectionIndex}:${collection.title}:${editingLinkIndex}`"
      @save="handleSaveLinkEdit"
    />
  </div>
</template>

<script setup>
import { matchesBookmark } from '@/utils/bookmarkSearch'
import { DEFAULT_FOLDER_STYLE, folderColorForIndex } from '@/utils/folderStyle'
import { ArrowsPointingOutIcon, DocumentDuplicateIcon, PencilSquareIcon, PlusIcon } from '@heroicons/vue/24/outline'
import { ref, watch, computed, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import draggable from 'vuedraggable'
import FolderGlyph from './FolderGlyph.vue'
import LinkItem from './LinkItem.vue'
import CollectionTitleModal from './CollectionTitleModal.vue'
import LinkEditModal from './LinkEditModal.vue'

const { t } = useI18n()

const props = defineProps({
  pageKey: { type: String, default: '' },
  transferLabel: { type: String, default: '' },
  collection: {
    type: Object,
    required: true
  },
  collectionIndex: {
    type: Number,
    required: true
  },
  canEdit: {
    type: Boolean,
    default: false
  },
  searchQuery: {
    type: String,
    default: ''
  },
  activeSublink: {
    type: String,
    default: ''
  },
  folderStyle: {
    type: String,
    default: DEFAULT_FOLDER_STYLE
  },
})

const folderColor = computed(() => folderColorForIndex(props.collectionIndex))

const emit = defineEmits([
  'update-title',
  'update-link',
  'delete-link',
  'links-changed',
  'link-drag-start',
  'link-drag-end',
  'add-link',
  'transfer-collection'
])

// Local state for draggable
const localLinks = ref([])

// Sync local links with props
watch(() => props.collection.links, (newLinks) => {
  localLinks.value = JSON.parse(JSON.stringify(newLinks || []))
}, { immediate: true, deep: true })

const filteredLinksWithSublink = computed(() =>
  localLinks.value.filter(link => matchesBookmark(link, props.searchQuery, props.activeSublink))
)

// Should hide collection if no links match
const shouldHide = computed(() => {
  if (!props.searchQuery && !props.activeSublink) return false
  return filteredLinksWithSublink.value.length === 0
})

// Title modal
const showTitleModal = ref(false)

// Long press for title (same behavior as LinkItem)
let titleLongPressTimer = null
onUnmounted(() => clearTimeout(titleLongPressTimer))
const longPressDelay = 500

// Mouse handlers (desktop) - long press to edit
const handleTitleMouseDown = (e) => {
  if (!props.canEdit) return
  
  titleLongPressTimer = setTimeout(() => {
    openTitleModal()
  }, longPressDelay)
}

const handleTitleMouseUp = () => {
  if (titleLongPressTimer) {
    clearTimeout(titleLongPressTimer)
    titleLongPressTimer = null
  }
}

const handleTitleMouseLeave = () => {
  if (titleLongPressTimer) {
    clearTimeout(titleLongPressTimer)
    titleLongPressTimer = null
  }
}

// Touch handlers (mobile) - long press to edit
const handleTitleTouchStart = (e) => {
  if (!props.canEdit) return
  titleLongPressTimer = setTimeout(() => {
    openTitleModal()
  }, longPressDelay)
}

const handleTitleTouchEnd = () => {
  if (titleLongPressTimer) {
    clearTimeout(titleLongPressTimer)
    titleLongPressTimer = null
  }
}

const handleTitleTouchMove = () => {
  if (titleLongPressTimer) {
    clearTimeout(titleLongPressTimer)
    titleLongPressTimer = null
  }
}

const openTitleModal = () => {
  showTitleModal.value = true
}

const handleSaveTitle = (title, done) => {
  emit('update-title', title, done)
}

const handleTransferCollection = () => {
  emit('transfer-collection')
}

// Link edit modal
const showLinkModal = ref(false)
const editingLink = ref(null)
const editingLinkIndex = ref(-1)

const handleEditLink = (index, link) => {
  editingLinkIndex.value = index
  editingLink.value = JSON.parse(JSON.stringify(link))
  showLinkModal.value = true
}

const handleSaveLinkEdit = (updatedLink, done) => {
  emit('update-link', editingLinkIndex.value, updatedLink, done)
}

// Draggable handlers
const handleDragStart = (evt) => {
  const link = localLinks.value[evt.oldIndex]
  emit('link-drag-start', {
    linkIndex: evt.oldIndex,
    linkIdx: link?.__idx,
    collectionIdx: props.collection.__idx
  })
}

const handleDragEnd = (evt) => {
  emit('link-drag-end', evt)
}

const handleLinksChange = (evt) => {
  // Sortable also reports provisional moves on Escape. Only commit completed drops.
  const event = evt.originalEvent
  if (['dragend', 'touchcancel', 'pointercancel'].includes(event?.type)) {
    localLinks.value = JSON.parse(JSON.stringify(props.collection.links || []))
    return
  }
  // A quick drag can cross several rows during Sortable's swap delay. Respect
  // the final row under the pointer if the preview stopped one row short.
  if (evt.from === evt.to && event?.type === 'drop') {
    const target = event.target.closest('[data-link-key]')?.dataset.linkKey
    const original = props.collection.links
    const index = original.findIndex(link => link.__idx === target)
    if ((evt.oldIndex > evt.newIndex && index >= 0 && index < evt.newIndex) ||
        (evt.oldIndex < evt.newIndex && index > evt.newIndex)) {
      localLinks.value.splice(index, 0, ...localLinks.value.splice(evt.newIndex, 1))
    }
  }
  emit('links-changed', localLinks.value)
}
</script>

<style scoped>
.collection {
  min-width: 0; position: relative; display: flex; flex-direction: column;
  container-type: inline-size; container-name: collection;
  border-radius: 12px; background: var(--panel); border: 1px solid var(--line); box-shadow: var(--shadow);
  transition: border-color .18s var(--ease-out), box-shadow .18s var(--ease-out);
}
.collection:hover { border-color: color-mix(in srgb, var(--ink) 18%, var(--line)); box-shadow: 0 2px 8px -2px rgb(0 0 0 / 0.06); }
.collection:has(.sub-links-dropdown) { z-index: 25; }
.collection-head { display: flex; align-items: center; gap: 8px; margin: 0 15px; padding: 7px 0; min-height: 46px; border-bottom: 1px solid var(--line); }
.collection-head > div:first-child { flex: none; padding: 4px 0; display: grid; place-items: center; }
.folder, .move { grid-area: 1 / 1; transition: opacity .15s var(--ease-out), transform .15s var(--ease-out), color .15s; }
.collection-drag-handle { cursor: grab; touch-action: none; }
.move { width: 18px; height: 18px; stroke-width: 1.8; color: var(--muted); opacity: 0; transform: scale(0.85); pointer-events: none; }
.collection-drag-handle:hover .folder { opacity: 0; transform: scale(0.85); }
.collection-drag-handle:hover .move { opacity: 1; transform: scale(1); color: var(--accent); }
h3 { min-width: 0; font-weight: 620; font-size: 15px; letter-spacing: -.015em; user-select: none; overflow-wrap: anywhere; }
.link-count { font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; }
.collection-actions { display: flex; margin-left: auto; margin-right: -6px; }
.collection-actions .icon-control { width: 31px; height: 31px; }
.collection-actions svg { width: 16px; height: 16px; transition: transform .18s var(--ease-out); }
.collection-actions button:last-child svg { width: 20px; height: 20px; }
.collection-actions button:last-child:hover svg { transform: rotate(90deg); }
@media (hover: hover) {
  .collection-actions button:not(:last-child) { transition: opacity .16s var(--ease-out), transform .16s var(--ease-out), background-color .15s, color .15s; }
  .collection:not(:hover):not(:focus-within) .collection-actions button:not(:last-child) { opacity: 0; transform: translateX(3px); pointer-events: none; }
}
.bookmark-list { --row-height: 36px; flex: 1; position: relative; display: flex; flex-direction: column; align-items: flex-start; align-content: flex-start; gap: 2px; padding: 6px 8px 8px; min-height: 52px; }
.compact .bookmark-list { --row-height: 34px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: stretch; align-content: start; gap: 6px; padding: 8px 10px 10px; }
.compact .empty-state-hint { grid-column: 1 / -1; }
@container collection (max-width: 339px) {
  .compact .bookmark-list { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 360px) {
  .compact .bookmark-list { grid-template-columns: minmax(0, 1fr); }
}
@media (pointer: coarse) {
  .bookmark-list, .compact .bookmark-list { --row-height: 44px; }
  .collection-actions .icon-control { width: 35px; height: 36px; }
  .collection-head { padding-block: 5px; }
}

/* Hide empty state hint when there are items being dragged in */
.links-draggable:has(.sortable-ghost) .empty-state-hint,
.links-draggable:has(.link-drag-handle) .empty-state-hint {
  display: none;
}
</style>

<style>
/* Link drag styles - must be global for vuedraggable dynamic classes */

/* Source element - stays in place but faded */
.link-dragging-source {
  opacity: 0.4 !important;
  position: relative;
}

.link-dragging-source::after {
  content: '';
  position: absolute;
  inset: -2px;
  background: rgba(59, 130, 246, 0.15);
  border-radius: 4px;
  pointer-events: none;
}

/* Keep the target height stable when moving a row between collections. */
.link-drop-indicator {
  height: var(--row-height) !important;
  border: 1px dashed var(--accent);
  background: var(--tint);
  border-radius: 8px;
}
.link-drop-indicator > * { visibility: hidden; }
</style>
