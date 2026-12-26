<template>
  <WorkspaceSignIn v-if="!authStore.isLoggedIn" />
  <AppLayout v-else
    :pages="pageStore.myPages"
    :currentPageId="pageId"
    :user="authStore.user"
    @create-page="showCreateModal = true"
    @select-page="selectPage"
    @delete-page="handleDeletePage"
    @logout="handleLogout"
  >
    <SaveStatus :saving="autoSave.isSaving.value" :saved="autoSave.showSavedMessage.value" :error="autoSave.saveError.value" @retry="retrySave" />

    <div class="board" :class="{ compact, borderless: boardStyle === 'borderless', 'style-card': boardStyle === 'card' }">
      <!-- Drag Delete Zone -->
      <DragDeleteZone
        ref="deleteZoneRef"
        :visible="isDragging"
        @delete="handleDragDelete"
      />
      <!-- Loading -->
      <div v-if="loading" class="flex justify-center py-24">
        <div class="animate-spin rounded-full h-10 w-10 border-2 border-gray-900 border-t-transparent"></div>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="text-center py-24">
        <div class="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <p class="text-red-600 mb-4">{{ error }}</p>
        <button @click="loadPage" class="btn btn-secondary">{{ t('page.retry') }}</button>
      </div>

      <!-- Page Content -->
      <div v-else-if="page" class="animate-fade-in">
        <BoardHeader
          v-model:query="searchQuery"
          v-model:sublink="activeSublink"
          v-model:compact="compact"
          v-model:folderStyle="folderStyle"
          v-model:boardStyle="boardStyle"
          v-model:organizing="organizing"
          :page="page"
          :collections="localCollections"
          :editable="canEdit"
          :shareable="page.is_self"
          @edit="showEditPageModal = true"
          @link="openAddLink()"
          @collection="showAddCollectionModal = true"
          @share="showShareModal = true"
        />

        <!-- Collections Grid with Draggable -->
        <draggable
          v-if="canEdit"
          ref="collectionsGridRef"
          v-model="localCollections"
          :disabled="!organizing || Boolean(searchQuery.trim() || activeSublink)"
          :group="{ name: 'collections', pull: true, put: ['collections'] }"
          item-key="__idx"
          handle=".collection-drag-handle"
          ghost-class="collection-drop-indicator"
          chosen-class="collection-dragging-source"
          drag-class="collection-drag-preview"
          :force-fallback="true"
          :fallback-class="'collection-drag-fallback'"
          :animation="0"
          :scroll="true"
          :scrollSensitivity="100"
          :scrollSpeed="80"
          :bubbleScroll="true"
          @start="handleCollectionDragStart"
          @end="handleCollectionDragEnd"
          @change="handleCollectionsChange"
          class="collections-grid"
        >
          <template #item="{ element: collection, index }">
            <LinkCollection
              :key="collection.__idx"
              :collection="collection"
              :collectionIndex="index"
              :page-key="page?.page_id"
              :canEdit="canEdit"
              :organizing="canEdit && organizing"
              :searchQuery="searchQuery"
              :activeSublink="activeSublink"
              :folderStyle="folderStyle"
              @update-title="(title, done) => updateCollectionTitle(index, title, done)"
              @update-link="(linkIndex, link, done) => updateLink(index, linkIndex, link, done)"
              @links-changed="(links) => updateCollectionLinks(index, links)"
              @link-drag-start="(info) => handleLinkDragStart(index, info)"
              @link-drag-end="(evt) => handleLinkDragEnd(evt)"
              @transfer-collection="openCollectionTransfer(index)"
              @add-link="openAddLink(collection.__idx)"
            />
          </template>
        </draggable>

        <!-- Read-only mode -->
        <div v-else ref="collectionsGridRef" class="collections-grid">
          <LinkCollection
            v-for="(collection, index) in localCollections"
            :key="index"
            :collection="collection"
            :collectionIndex="index"
              :page-key="page?.page_id"
            :canEdit="false"
            :searchQuery="searchQuery"
            :activeSublink="activeSublink"
            :folderStyle="folderStyle"
          />
        </div>

      </div>
    </div>

    <!-- Create Page Modal -->
    <CreatePageModal v-model:show="showCreateModal" @created="handlePageCreated" />

    <!-- Share Modal -->
    <ShareModal
      :before-action="autoSave.flush"
      v-if="page"
      v-model:show="showShareModal"
      :page="page"
    />

    <!-- Add Link Modal -->
    <EditPageModal v-if="page" v-model:show="showEditPageModal" :title="page.title" :brief="page.brief" @save="handleSavePageInfo" />
    <AddLinkModal
      :draft-scope="page?.page_id || ''"
      v-model:show="showAddLinkModal"
      :collections="localCollections"
      :locked-collection-id="addLinkCollectionId"
      :onImportBookmarks="handleImportBookmarks"
      @add="handleAddNewLink"
      @batch-add="handleBatchAddLinks"
    />

    <!-- Add Collection Modal -->
    <AddCollectionModal
      v-model:show="showAddCollectionModal"
      @confirm="handleAddCollection"
    />

    <CollectionTransferModal
      v-model:show="showCollectionTransferModal"
      :pages="pageStore.myPages"
      :current-page-id="pageId"
      :collection-title="localCollections[transferCollectionIndex]?.title"
      :loading="transferringCollection"
      @confirm="handleCollectionTransfer"
    />

    <!-- Alert Modal -->
    <AlertModal
      v-model:show="alertModal.show"
      :type="alertModal.type"
      :title="alertModal.title"
      :message="alertModal.message"
    />

    <!-- Confirm Modal -->
    <ConfirmModal
      v-model:show="confirmModal.show"
      :type="confirmModal.type"
      :title="confirmModal.title"
      :message="confirmModal.message"
      :confirm-text="confirmModal.confirmText"
      @confirm="confirmModal.onConfirm"
      @cancel="confirmModal.onCancel"
    />
  </AppLayout>
</template>

<script setup>
import BoardHeader from '@/components/BoardHeader.vue'
import { useBoardView } from '@/composables/useBoardView'
import { useMasonryGrid } from '@/composables/useMasonryGrid'
import EditPageModal from '@/components/EditPageModal.vue'
import SaveStatus from '@/components/SaveStatus.vue'
import { persistPageMutation, appendLinks } from '@/utils/pageMutation'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import { persistLinkEdit } from '@/utils/linkEditor'
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '@/stores/auth'
import { usePageStore } from '@/stores/page'
import { useAuth } from '@/composables/useAuth'
import { useAutoSave } from '@/composables/useAutoSave'
import { completeLinkDrop } from '@/utils/linkDrag'
import draggable from 'vuedraggable'
import AppLayout from '@/components/AppLayout.vue'
import WorkspaceSignIn from '@/components/WorkspaceSignIn.vue'
import LinkCollection from '@/components/LinkCollection.vue'
import ShareModal from '@/components/ShareModal.vue'
import CreatePageModal from '@/components/CreatePageModal.vue'
import AddLinkModal from '@/components/AddLinkModal.vue'
import AddCollectionModal from '@/components/AddCollectionModal.vue'
import CollectionTransferModal from '@/components/CollectionTransferModal.vue'
import DragDeleteZone from '@/components/DragDeleteZone.vue'
import AlertModal from '@/components/AlertModal.vue'
import ConfirmModal from '@/components/ConfirmModal.vue'
import {
  ensureCollectionsIdx,
  ensureLinkIdx,
  cloneCollectionWithNewIds,
  createEmptyCollection,
  stripCollectionsForSave,
  removeCollectionByIdx,
  removeLinkByIdx
} from '@/utils/collections'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const pageStore = usePageStore()
const { handleLogout: logout } = useAuth()
const { t } = useI18n()

const pageId = computed(() => route.params.pageId)
const page = computed(() => pageStore.currentPage)
const loading = ref(false)
const showEditPageModal = ref(false)
const error = ref('')
const showShareModal = ref(false)
const showCreateModal = ref(false)
const showAddLinkModal = ref(false)
const addLinkCollectionId = ref(null)
const openAddLink = (collectionId = null) => {
  addLinkCollectionId.value = collectionId
  showAddLinkModal.value = true
}
const showAddCollectionModal = ref(false)
const showCollectionTransferModal = ref(false)
const transferCollectionIndex = ref(-1)
const transferringCollection = ref(false)

const { searchQuery, activeSublink, compact, folderStyle, boardStyle } = useBoardView(pageId)
const organizing = ref(false)
watch(pageId, () => { organizing.value = false })
const collectionsGridRef = ref(null)

// Alert modal state
const alertModal = ref({
  show: false,
  type: 'error',
  title: 'Error',
  message: ''
})

// Confirm modal state
const confirmModal = ref({
  show: false,
  type: 'warning',
  title: 'Confirm',
  message: '',
  confirmText: 'Confirm',
  onConfirm: () => {},
  onCancel: () => {}
})

// Show alert modal
const showAlert = (message, type = 'error', title = 'Error') => {
  alertModal.value = {
    show: true,
    type,
    title,
    message
  }
}

// Show confirm modal with promise
const showConfirm = (message, options = {}) => {
  return new Promise((resolve) => {
    confirmModal.value = {
      show: true,
      type: options.type || 'warning',
      title: options.title || 'Confirm',
      message,
      confirmText: options.confirmText || 'Confirm',
      onConfirm: () => resolve(true),
      onCancel: () => resolve(false)
    }
  })
}

// Drag delete state
const isDragging = ref(false)
useMasonryGrid(collectionsGridRef, [compact, boardStyle, searchQuery, activeSublink, organizing], { paused: isDragging })
const deleteZoneRef = ref(null)
const dragType = ref(null) // 'collection' or 'link'
const dragCollectionIdx = ref(null)
const dragLinkIdx = ref(null)

// Can edit check
const canEdit = computed(() => !loading.value && page.value?.page_id === pageId.value && Array.isArray(page.value?.collections) && page.value?.page_conf?.can_edit)

// Local collections for editing (reactive copy)
const localCollections = ref([])

// Auto save functionality. Queue complete page snapshots so route changes do
// not redirect an older page's pending save to the newly selected page.
const autoSave = useAutoSave(async (payload) => {
  return pageStore.updatePage(payload)
})

const saveMutation = (mutate) => persistPageMutation({
  getPage: () => page.value, getCollections: () => localCollections.value,
  commit: (draft) => {
    page.value.title = draft.title; page.value.brief = draft.brief
    page.value.collections = JSON.parse(JSON.stringify(draft.collections))
    localCollections.value = ensureCollectionsIdx(draft.collections)
  },
  flush: autoSave.flush, save: pageStore.updatePage, mutate
})
const completeMutation = async (mutate, done) => {
  try { await saveMutation(mutate); done?.() } catch (error) { done?.(error) }
}
const handleSavePageInfo = ({ title, brief }, done) => completeMutation(draft => { draft.title = title; draft.brief = brief }, done)
const retrySave = async () => { try { await autoSave.flush() } catch { /* status retains the error */ } }
const guardPageLeave = async () => {
  if (transferringCollection.value) return false
  try { await autoSave.flush(); return !transferringCollection.value } catch { return false }
}
onBeforeRouteLeave(guardPageLeave)
onBeforeRouteUpdate(guardPageLeave)

const queueAutoSave = () => {
  if (!page.value) return

  autoSave.markDirty({
    page_id: page.value.page_id,
    title: page.value.title,
    brief: page.value.brief,
    collections: stripCollectionsForSave(localCollections.value),
    version: page.value.version,
    mask: 7
  })
}

// Watch for page changes to sync local collections
watch(() => page.value, (newPage) => {
  if (newPage) {
    localCollections.value = ensureCollectionsIdx(
      JSON.parse(JSON.stringify(newPage.collections || []))
    )
  }
}, { immediate: true })

// Load page
let pageRequest = 0
const loadPage = async () => {
  const request = ++pageRequest
  const requestToken = authStore.token
  const id = pageId.value
  if (!id) {
    error.value = t('page.pageIdNotExist')
    return
  }

  loading.value = true
  error.value = ''

  try {
    await pageStore.fetchPage(id)
  } catch (err) {
    if (request !== pageRequest) return
    if (authStore.expireSession(err, requestToken)) return
    console.error('Load page error:', err)
    error.value = err.message || t('page.failedToLoadPage')
  } finally {
    if (request === pageRequest) loading.value = false
  }
}

// Select page (from sidebar)
const selectPage = (id) => {
  if (id !== pageId.value) {
    router.push(`/page/${id}`)
  }
}

// Delete page
const handleDeletePage = async (id) => {
  const confirmed = await showConfirm(
    t('confirm.deletePageConfirm'),
    { type: 'danger', title: t('confirm.deletePageTitle'), confirmText: t('confirm.delete') }
  )
  if (!confirmed) return
  
  try {
    await autoSave.flush()
    await pageStore.deletePage(id)
    if (id === pageId.value) {
      router.push('/')
    }
  } catch (err) {
    console.error('Failed to delete page:', err)
    showAlert(err.message || 'Unknown error', 'error', t('confirm.deleteFailed'))
  }
}

// Handle logout
const handleLogout = async () => {
  if (!await guardPageLeave()) return
  await logout()
}

// Handle page created
const handlePageCreated = (id) => {
  showCreateModal.value = false
  if (id) {
    router.push(`/page/${id}`)
  }
}

// ==================== Drag Delete Handlers ====================

const handleCollectionDragStart = (evt) => {
  isDragging.value = true
  dragType.value = 'collection'
  dragCollectionIdx.value = localCollections.value[evt.oldIndex]?.__idx ?? null
}

const handleCollectionDragEnd = (evt) => {
  // Check if dropped on delete zone using mouse position
  if (evt.originalEvent && deleteZoneRef.value?.isPointInZone) {
    const { clientX, clientY } = evt.originalEvent
    if (deleteZoneRef.value.isPointInZone(clientX, clientY)) {
      handleDragDelete()
      return
    }
  }
  
  isDragging.value = false
  dragType.value = null
  dragCollectionIdx.value = null
}

const handleLinkDragStart = (collectionIndex, { linkIdx, collectionIdx }) => {
  isDragging.value = true
  dragType.value = 'link'
  dragCollectionIdx.value = collectionIdx ?? localCollections.value[collectionIndex]?.__idx ?? null
  dragLinkIdx.value = linkIdx ?? null
}

const handleLinkDragEnd = (evt) => {
  // Check if dropped on delete zone using mouse position
  if (evt?.originalEvent && deleteZoneRef.value?.isPointInZone) {
    const { clientX, clientY } = evt.originalEvent
    if (deleteZoneRef.value.isPointInZone(clientX, clientY)) {
      handleDragDelete()
      return
    }
  }

  if (completeLinkDrop(localCollections.value, dragLinkIdx.value, evt)) queueAutoSave()
  
  isDragging.value = false
  dragType.value = null
  dragCollectionIdx.value = null
  dragLinkIdx.value = null
}

const handleDragDelete = async () => {
  // Capture current drag state before async operation
  // (drag end handlers may reset these values while confirm modal is open)
  const currentDragType = dragType.value
  const currentCollectionIdx = dragCollectionIdx.value
  const currentLinkIdx = dragLinkIdx.value
  
  const itemType = currentDragType === 'collection' ? 'folder' : 'link'
  
  const confirmed = await showConfirm(
    t('confirm.deleteItemConfirm', { item: itemType }),
    { type: 'danger', title: t('confirm.deleteItemTitle', { item: itemType.charAt(0).toUpperCase() + itemType.slice(1) }), confirmText: t('confirm.delete') }
  )
  
  if (confirmed) {
    if (currentDragType === 'collection' && currentCollectionIdx) {
      removeCollectionByIdx(localCollections.value, currentCollectionIdx)
      queueAutoSave()
    } else if (currentDragType === 'link' && currentCollectionIdx && currentLinkIdx) {
      removeLinkByIdx(localCollections.value, currentCollectionIdx, currentLinkIdx)
      queueAutoSave()
    }
  }
  
  // Reset drag state
  isDragging.value = false
  dragType.value = null
  dragCollectionIdx.value = null
  dragLinkIdx.value = null
}

// ==================== Collection Operations ====================

// Add collection from modal
const handleAddCollection = ({ name, position }, done) => completeMutation(draft => {
  const collection = createEmptyCollection(name, [])
  position === 'head' ? draft.collections.unshift(collection) : draft.collections.push(collection)
}, done)

// Update collection title
const updateCollectionTitle = (index, title, done) => completeMutation(draft => {
  if (!draft.collections[index]) throw new Error('Folder is no longer available')
  draft.collections[index].title = title
}, done)

const openCollectionTransfer = (index) => {
  transferCollectionIndex.value = index
  showCollectionTransferModal.value = true
}

const handleCollectionTransfer = async ({ operation, targetPageId }) => {
  if (transferringCollection.value) return
  const index = transferCollectionIndex.value
  const original = localCollections.value[index]
  const sourcePageId = page.value?.page_id
  const sourceCollectionId = original?.__idx
  if (!sourcePageId || !sourceCollectionId || !targetPageId || !['copy', 'move'].includes(operation)) return

  transferringCollection.value = true
  try {
    if (targetPageId === sourcePageId) {
      if (operation !== 'copy') return
      await saveMutation(draft => {
        const source = draft.collections[index]
        if (source?.__idx !== sourceCollectionId) throw new Error(t('collection.transferFailed'))
        const copy = cloneCollectionWithNewIds(source)
        copy.title = source.title ? `${source.title} ${t('collection.copy')}` : t('collection.copy')
        draft.collections.splice(index + 1, 0, copy)
      })
    } else {
      await autoSave.flush()
      if (page.value?.page_id !== sourcePageId || localCollections.value[index]?.__idx !== sourceCollectionId) {
        throw new Error(t('collection.transferFailed'))
      }
      await pageStore.transferCollection({
        sourcePageId,
        targetPageId,
        sourceCollectionIndex: index,
        operation,
        sourceVersion: page.value.version
      })
      if (operation === 'move' && page.value?.page_id === sourcePageId) {
        const currentIndex = localCollections.value.findIndex(collection => collection.__idx === sourceCollectionId)
        if (currentIndex !== -1) localCollections.value.splice(currentIndex, 1)
      }
    }

    showCollectionTransferModal.value = false
    showAlert(
      operation === 'copy' ? t('collection.copySuccess') : t('collection.moveSuccess'),
      'success',
      t('confirm.notice')
    )
  } catch (err) {
    showAlert(err.message || t('collection.transferFailed'), 'error', t('confirm.error'))
  } finally {
    transferringCollection.value = false
  }
}

// Update collection links (for drag and drop)
const updateCollectionLinks = (index, links) => {
  localCollections.value[index].links = links
  queueAutoSave()
}

// Handle collections order change (drag)
const handleCollectionsChange = () => {
  queueAutoSave()
}

// ==================== Link Operations ====================

// Update link
const updateLink = async (collectionIndex, linkIndex, link, done) => {
  try {
    await persistLinkEdit({
      getPage: () => page.value, getCollections: () => localCollections.value,
      collectionIndex, linkIndex, link, flush: autoSave.flush, save: pageStore.updatePage
    })
    done?.()
  } catch (error) {
    done?.(error)
  }
}

// Delete link
const deleteLink = (collectionIndex, linkIndex) => {
  localCollections.value[collectionIndex].links.splice(linkIndex, 1)
  queueAutoSave()
}

// Handle add new link from modal
const handleAddNewLink = ({ link, collectionIndex, collectionId, newCollectionName }, done) => completeMutation(draft => {
  appendLinks(draft.collections, { links: [ensureLinkIdx({ ...link })], collectionIndex, collectionId, newCollectionName }, createEmptyCollection)
}, done)

// Handle batch add links from modal
const handleBatchAddLinks = ({ links, collectionIndex, collectionId, newCollectionName }, done) => completeMutation(draft => {
  appendLinks(draft.collections, { links: links.map(link => ensureLinkIdx({ ...link })), collectionIndex, collectionId, newCollectionName }, createEmptyCollection)
}, done)

// Handle import bookmarks from modal
const handleImportBookmarks = ({ folders }) => saveMutation(draft => {
  const nonEmpty = (folders || []).filter(folder => folder.links?.length)
  if (!nonEmpty.length) throw new Error('No bookmarks to import')
  for (const folder of nonEmpty) draft.collections.push(createEmptyCollection(folder.title || t('modal.importedFolder'), folder.links))
})


// Watch for route changes
watch(pageId, (newId) => {
  if (newId) {
    loadPage()
  }
})

// Load my space for sidebar
onMounted(async () => {
  const requestToken = authStore.token
  try {
    await pageStore.fetchMySpace()
  } catch (err) {
    if (authStore.expireSession(err, requestToken)) return
    console.error('Failed to fetch space:', err)
  }
  loadPage()
})

</script>

<style scoped>
/* Prevent layout shift during collection drag */
.collections-grid {
  min-height: 100px;
}
</style>

<style>
/* Collection drag styles - must be global for vuedraggable dynamic classes */

/* Source element - stays in place but faded */
.collection-dragging-source {
  opacity: 0.4 !important;
  background: rgba(59, 130, 246, 0.08) !important;
  border: 2px dashed #93c5fd !important;
  box-shadow: none !important;
}

/* Drop indicator - blue line showing where item will be inserted */
.collection-drop-indicator {
  position: relative !important;
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  opacity: 1 !important;
  min-height: 8px !important;
  max-height: 8px !important;
  height: 8px !important;
  padding: 0 !important;
  margin: 0 !important;
  overflow: visible !important;
  border-radius: 0 !important;
}

.collection-drop-indicator::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 4px;
  transform: translateY(-50%);
  background: linear-gradient(90deg, #3b82f6, #60a5fa, #3b82f6);
  border-radius: 2px;
  box-shadow: 0 0 12px rgba(59, 130, 246, 0.6), 0 0 4px rgba(59, 130, 246, 0.8);
  animation: collection-indicator-pulse 1.5s ease-in-out infinite;
}

@keyframes collection-indicator-pulse {
  0%, 100% {
    box-shadow: 0 0 12px rgba(59, 130, 246, 0.6), 0 0 4px rgba(59, 130, 246, 0.8);
  }
  50% {
    box-shadow: 0 0 20px rgba(59, 130, 246, 0.8), 0 0 8px rgba(59, 130, 246, 1);
  }
}

.collection-drop-indicator > * {
  display: none !important;
}

/* Drag preview - the element being dragged */
.collection-drag-preview {
  opacity: 0.9 !important;
  transform: rotate(2deg) !important;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15) !important;
}

/* Fallback drag element */
.collection-drag-fallback {
  opacity: 0.95 !important;
  transform: rotate(1deg) scale(1.02) !important;
  box-shadow: 0 12px 35px rgba(0, 0, 0, 0.25) !important;
  border: 2px solid #3b82f6 !important;
  background: white !important;
  z-index: 9999 !important;
}
</style>
