<template>
  <div 
    v-show="!shouldHide"
    :data-link-collection="canEdit ? collection.__idx : undefined"
    @dragover="canEdit && $event.preventDefault()"
    class="collection group"
  >
    <header class="collection-head">
      <div :class="{ 'collection-drag-handle': canEdit }" :title="canEdit ? t('linkEditor.drag') : undefined">
        <FolderIcon class="folder" :class="folderColors[collectionIndex % folderColors.length]" />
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
      <div v-if="!filteredLinksWithSublink.length" class="w-full text-center py-4 text-gray-400 dark:text-slate-500 text-sm">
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
import { FolderIcon } from '@heroicons/vue/24/solid'
import { matchesBookmark } from '@/utils/bookmarkSearch'
import { ArrowsPointingOutIcon, DocumentDuplicateIcon, PencilSquareIcon, PlusIcon } from '@heroicons/vue/24/outline'
import { ref, watch, computed, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import draggable from 'vuedraggable'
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
})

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

const folderColors = ['text-amber-500', 'text-blue-500', 'text-emerald-500', 'text-violet-400', 'text-rose-400', 'text-orange-400']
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
  border-radius: 16px; background: var(--panel); border: 1px solid var(--line); box-shadow: var(--shadow);
  transition: border-color .15s;
}
.collection:hover { border-color: color-mix(in srgb, var(--accent) 35%, var(--line)); }
.collection-head { display: flex; align-items: center; gap: 9px; margin: 0 16px; padding: 13px 0; min-height: 58px; border-bottom: 1px solid var(--line); }
.collection-head > div:first-child { flex: none; padding: 4px 0; }
.folder, .move { width: 21px; height: 21px; }
.collection-drag-handle { cursor: grab; touch-action: none; }
.move, .collection-drag-handle:hover .folder { display: none; }
.collection-drag-handle:hover .move { display: block; color: var(--accent); }
h3 { min-width: 0; font-weight: 650; font-size: 16px; letter-spacing: -.015em; user-select: none; overflow-wrap: anywhere; }
.link-count { font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; }
.collection-actions { display: flex; margin-left: auto; margin-right: -6px; }
.collection-actions .icon-control { width: 31px; height: 31px; }
.collection-actions svg { width: 16px; height: 16px; }
.collection-actions button:last-child svg { width: 20px; height: 20px; }
@media (hover: hover) {
  .collection:not(:hover):not(:focus-within) .collection-actions button:not(:last-child) { opacity: 0; }
}
.bookmark-list { flex: 1; position: relative; display: flex; flex-direction: column; align-items: flex-start; align-content: flex-start; gap: 1px; padding: 8px 10px 12px; min-height: 68px; }
.compact .bookmark-list { flex-flow: row wrap; column-gap: 8px; }
@media (pointer: coarse) {
  .collection-actions .icon-control { width: 35px; height: 36px; }
  .collection-head { padding-block: 9px; }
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
  height: 42px !important;
  border: 1px dashed var(--accent);
  background: var(--tint);
  border-radius: 8px;
}
.link-drop-indicator > * { visibility: hidden; }
</style>
