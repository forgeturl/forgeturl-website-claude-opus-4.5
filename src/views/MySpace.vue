<template>
  <WorkspaceSignIn v-if="!authStore.isLoggedIn" />
  <AppLayout v-else
    :pages="pageStore.myPages"
    :currentPageId="selectedPageId"
    :user="authStore.user"
    @create-page="showCreateModal = true"
    @select-page="selectPage"
    @delete-page="handleDeletePage"
    @remove-shared-page="handleRemoveSharedPage"
    :removing-page-id="removingPageId"
    @logout="handleLogout"
  >
    <SaveStatus :saving="autoSave.isSaving.value" :saved="autoSave.showSavedMessage.value" :error="autoSave.saveError.value" @retry="retrySave" />
    <div v-if="Object.keys(retainedDrafts).length" role="status" class="m-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-900/30 dark:text-amber-200">
      {{ t('sharedSpace.draftRetained') }}
      <button class="ml-2 underline" @click="downloadRetainedDrafts">{{ t('sharedSpace.downloadDraft') }}</button>
    </div>

    <!-- Main Content Area -->
    <div class="board" :class="{ compact, borderless: boardStyle === 'borderless', 'style-card': boardStyle === 'card' }">
      <!-- Drag Delete Zone -->
      <DragDeleteZone
        ref="deleteZoneRef"
        :visible="isDragging"
        @delete="handleDragDelete"
      />
      
      <!-- Loading -->
      <div v-if="pageLoading || (pageStore.loading && !pageStore.myPages.length)" class="flex justify-center py-24">
        <div class="animate-spin rounded-full h-10 w-10 border-2 border-gray-900 dark:border-brand-400 border-t-transparent"></div>
      </div>

      <div v-else-if="selectedPage?.is_not_found" role="alert" class="py-16 text-center text-sm text-gray-500 dark:text-slate-400">
        <p>{{ t('sharedSpace.expired') }}</p>
        <button v-if="isSharedEntry(selectedPage)" class="btn btn-secondary mt-4" :disabled="!!removingPageId" @click="handleRemoveSharedPage(selectedPage.page_id)">{{ t('sharedSpace.remove') }}</button>
      </div>
      <div v-else-if="pageLoadError" role="alert" class="py-16 text-center text-sm text-red-600"><p>{{ pageLoadError }}</p><button class="mt-4 rounded-lg border px-4 py-2" @click="spaceLoadFailed ? loadSpace() : selectPage(requestedPageId)">{{ t('page.retry') }}</button></div>
      <!-- Empty State - No Pages -->
      <div v-else-if="!pageStore.myPages.length" class="flex flex-col items-center justify-center py-24">
        <div class="w-16 h-16 bg-gray-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
          <svg class="w-8 h-8 text-gray-400 dark:text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 class="text-lg font-medium text-gray-900 dark:text-slate-100 mb-2">{{ t('space.noPages') }}</h3>
        <p class="text-gray-500 dark:text-slate-400 mb-6">{{ t('space.noPagesDesc') }}</p>
        <button @click="showCreateModal = true" class="btn btn-primary">
          {{ t('space.createPage') }}
        </button>
      </div>

      <!-- Page Detail View -->
      <div v-else-if="selectedPage" class="animate-fade-in">
        <BoardHeader
          v-model:query="searchQuery"
          v-model:sublink="activeSublink"
          v-model:compact="compact"
          v-model:folderStyle="folderStyle"
          v-model:boardStyle="boardStyle"
          v-model:organizing="organizing"
          :page="selectedPage"
          :collections="localCollections"
          :editable="canEdit"
          shareable
          @edit="showEditPageModal = true"
          @link="openAddLink()"
          @collection="showAddCollectionModal = true"
          @share="showShareModal = true"
        />

        <!-- Collections Grid with Draggable (Edit mode) -->
        <draggable
          v-if="canEdit"
          ref="collectionsGridRef"
          v-model="localCollections"
          :disabled="!organizing || Boolean(searchQuery.trim() || activeSublink)"
          :group="{ name: 'collections' }"
          item-key="__idx"
          handle=".collection-drag-handle"
          ghost-class="opacity-50"
          :animation="200"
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
              :page-key="selectedPage?.page_id"
              :canEdit="canEdit"
              :organizing="canEdit && organizing"
              :searchQuery="searchQuery"
              :activeSublink="activeSublink"
              :folderStyle="folderStyle"
              @update-title="(title, done) => updateCollectionTitle(index, title, done)"
              @update-link="(linkIndex, link, done) => updateLink(index, linkIndex, link, done)"
              @links-changed="(links) => updateCollectionLinks(index, links)"
              @link-drag-start="(info) => handleLinkDragStart(index, info)"
              @link-drag-end="handleLinkDragEnd"
              @transfer-collection="openCollectionTransfer(index)"
              @add-link="openAddLink(collection.__idx)"
            />
          </template>
        </draggable>

        <!-- Collections Grid (Read-only mode) -->
        <div v-else-if="selectedPage.collections && selectedPage.collections.length" ref="collectionsGridRef" class="collections-grid">
          <LinkCollection
            v-for="(collection, index) in selectedPage.collections"
            :key="index"
            :collection="collection"
            :collectionIndex="index"
              :page-key="selectedPage?.page_id"
            :canEdit="false"
            :searchQuery="searchQuery"
            :activeSublink="activeSublink"
            :folderStyle="folderStyle"
          />
        </div>

      </div>

      <!-- Select Page Hint -->
      <div v-else class="flex flex-col items-center justify-center py-24 text-gray-400 dark:text-slate-500">
        <svg class="w-12 h-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
        </svg>
        <p>{{ t('space.selectPage') }}</p>
      </div>
    </div>

    <!-- Create Page Modal -->
    <CreatePageModal v-model:show="showCreateModal" @created="handlePageCreated" />

    <!-- Share Modal -->
    <ShareModal
      :before-action="autoSave.flush"
      v-if="selectedPage"
      v-model:show="showShareModal"
      :page="selectedPage"
    />

    <!-- Add Link Modal -->
    <AddLinkModal
      :draft-scope="selectedPage?.page_id || ''"
      v-model:show="showAddLinkModal"
      :collections="localCollections"
      :locked-collection-id="addLinkCollectionId"
      @add="handleAddNewLink"
      @batch-add="handleBatchAddLinks"
      :onImportBookmarks="handleImportBookmarks"
    />

    <!-- Add Collection Modal -->
    <AddCollectionModal
      v-model:show="showAddCollectionModal"
      @confirm="handleAddCollection"
    />

    <CollectionTransferModal
      v-model:show="showCollectionTransferModal"
      :pages="pageStore.myPages"
      :current-page-id="selectedPageId"
      :collection-title="localCollections[transferCollectionIndex]?.title"
      :loading="transferringCollection"
      @confirm="handleCollectionTransfer"
    />

    <!-- Edit Page Modal -->
    <EditPageModal
      v-model:show="showEditPageModal"
      :title="selectedPage?.title"
      :brief="selectedPage?.brief"
      :saving="savingPageInfo"
      @save="handleSavePageInfo"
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
import SaveStatus from '@/components/SaveStatus.vue'
import { persistPageMutation, appendLinks } from '@/utils/pageMutation'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import { persistLinkEdit } from '@/utils/linkEditor'
import { ref, computed, onMounted, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { isSharedEntry } from '@/utils/sharedPages'
import { useAuthStore } from '@/stores/auth'
import { usePageStore } from '@/stores/page'
import { useAuth } from '@/composables/useAuth'
import { useAutoSave } from '@/composables/useAutoSave'
import { completeLinkDrop } from '@/utils/linkDrag'
import draggable from 'vuedraggable'
import AppLayout from '@/components/AppLayout.vue'
import WorkspaceSignIn from '@/components/WorkspaceSignIn.vue'
import CreatePageModal from '@/components/CreatePageModal.vue'
import ShareModal from '@/components/ShareModal.vue'
import LinkCollection from '@/components/LinkCollection.vue'
import AddLinkModal from '@/components/AddLinkModal.vue'
import AddCollectionModal from '@/components/AddCollectionModal.vue'
import CollectionTransferModal from '@/components/CollectionTransferModal.vue'
import DragDeleteZone from '@/components/DragDeleteZone.vue'
import EditPageModal from '@/components/EditPageModal.vue'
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

const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const pageStore = usePageStore()
const { handleLogout: logout } = useAuth()
const draftKey = `unavailable-shared-drafts:${authStore.user?.uid}`
const retainedDrafts = ref({})
try { retainedDrafts.value = JSON.parse(window.sessionStorage.getItem(draftKey) || '{}') } catch { /* no saved draft */ }
const downloadRetainedDrafts = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(retainedDrafts.value, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url; link.download = 'ForgetURL-unsaved-shared-pages.json'; link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const showCreateModal = ref(false)
const showShareModal = ref(false)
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
const showEditPageModal = ref(false)
const savingPageInfo = ref(false)
const selectedPageId = ref('')
const removingPageId = ref('')
const pageLoading = ref(false)
const pageLoadError = ref('')
const spaceLoadFailed = ref(false)
const requestedPageId = ref('')
let pageRequest = 0

// Initialization flag - prevents watch from triggering getPage before getMySpace completes
const initialized = ref(false)

const { searchQuery, activeSublink, compact, folderStyle, boardStyle } = useBoardView(selectedPageId)
const organizing = ref(false)
watch(selectedPageId, () => { organizing.value = false })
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

const selectedPage = computed(() => {
  if (!selectedPageId.value) return null
  return pageStore.myPages.find(p => p.page_id === selectedPageId.value)
})

// Can edit check
const canEdit = computed(() => !pageLoading.value && Array.isArray(selectedPage.value?.collections) && selectedPage.value?.page_conf?.can_edit)

// Local collections for editing (reactive copy)
const localCollections = ref([])

// Auto save functionality. Every queued item is a complete snapshot so it can
// finish safely even if the user switches to another page.
const autoSave = useAutoSave(async (payload) => {
  return pageStore.updatePage(payload)
})

const saveMutation = (mutate) => persistPageMutation({
  getPage: () => selectedPage.value, getCollections: () => localCollections.value,
  commit: (draft) => {
    selectedPage.value.title = draft.title; selectedPage.value.brief = draft.brief
    selectedPage.value.collections = JSON.parse(JSON.stringify(draft.collections))
    localCollections.value = ensureCollectionsIdx(draft.collections)
  },
  flush: autoSave.flush, save: pageStore.updatePage, mutate
})
const completeMutation = async (mutate, done) => {
  try { await saveMutation(mutate); done?.() } catch (error) { done?.(error) }
}
const retrySave = async () => { try { await autoSave.flush() } catch { /* status retains the error */ } }
const guardPageLeave = async () => {
  if (transferringCollection.value) return false
  try { await autoSave.flush(); return !transferringCollection.value }
  catch {
    if (!selectedPage.value?.is_not_found || !isSharedEntry(selectedPage.value)) return false
    try {
      await autoSave.retainPageDraft(selectedPageId.value, snapshot => {
        const drafts = { ...retainedDrafts.value, [snapshot.page_id]: snapshot }
        window.sessionStorage.setItem(draftKey, JSON.stringify(drafts))
        retainedDrafts.value = drafts
      })
      await autoSave.flush()
      return !transferringCollection.value
    } catch { return false }
  }
}
onBeforeRouteLeave(guardPageLeave)
onBeforeRouteUpdate(guardPageLeave)

const queueAutoSave = () => {
  if (!selectedPage.value) return

  autoSave.markDirty({
    page_id: selectedPage.value.page_id,
    title: selectedPage.value.title,
    brief: selectedPage.value.brief,
    collections: stripCollectionsForSave(localCollections.value),
    version: selectedPage.value.version,
    mask: 7
  })
}

// Save page info through the same serializer as collection changes.
const handleSavePageInfo = ({ title, brief }, done) => completeMutation(draft => {
  draft.title = title; draft.brief = brief
}, done)

// Watch for page changes to sync local collections
watch(() => selectedPage.value, (newPage) => {
  if (newPage && Array.isArray(newPage.collections)) {
    localCollections.value = ensureCollectionsIdx(
      JSON.parse(JSON.stringify(newPage.collections || []))
    )
  } else localCollections.value = []
}, { immediate: true })
watch(() => selectedPage.value?.is_not_found, invalid => {
  if (!invalid) return
  localCollections.value = []
})

const selectPage = async (pageId) => {
  if (transferringCollection.value) return
  if (!pageId) return
  const request = ++pageRequest
  const requestToken = authStore.token
  requestedPageId.value = pageId
  pageLoading.value = true; pageLoadError.value = ''
  try {
    if (!await guardPageLeave()) return
    if (pageStore.myPages.find(page => page.page_id === pageId)?.is_not_found) {
      selectedPageId.value = pageId
      return
    }
    const loaded = await pageStore.fetchPage(pageId)
    if (request !== pageRequest) return
    const index = pageStore.myPages.findIndex(p => p.page_id === pageId)
    if (index !== -1) pageStore.myPages[index] = { ...pageStore.myPages[index], ...loaded }
    selectedPageId.value = pageId
  } catch (error) {
    if (request === pageRequest) {
      if (authStore.expireSession(error, requestToken)) return
      if (pageStore.myPages.find(page => page.page_id === pageId)?.is_not_found) selectedPageId.value = pageId
      else pageLoadError.value = error.message || t('page.failedToLoadPage')
    }
  } finally {
    if (request === pageRequest) pageLoading.value = false
  }
}

const handleRemoveSharedPage = async (pageId) => {
  if (removingPageId.value || !isSharedEntry(pageStore.myPages.find(page => page.page_id === pageId))) return
  const confirmed = await showConfirm(t('sharedSpace.removeHint'), {
    title: t('sharedSpace.remove'), confirmText: t('sharedSpace.remove')
  })
  if (!confirmed) return
  removingPageId.value = pageId
  try {
    if (!await guardPageLeave()) return
    await pageStore.removeSharedPage(pageId)
    pageLoadError.value = ''
    if (requestedPageId.value === pageId) {
      ++pageRequest; pageLoading.value = false; requestedPageId.value = ''
    }
    if (selectedPageId.value === pageId) {
      selectedPageId.value = ''; localCollections.value = []
      const next = pageStore.myPages[0]?.page_id
      if (next) await selectPage(next)
    }
  } catch (error) { showAlert(error.message || t('sharedSpace.removeFailed'), 'error', t('confirm.error')) }
  finally { removingPageId.value = '' }
}

const handleDeletePage = async (pageId) => {
  const confirmed = await showConfirm(
    t('confirm.deletePageConfirm'),
    { type: 'danger', title: t('confirm.deletePage'), confirmText: t('confirm.delete') }
  )
  if (!confirmed) return
  
  try {
    await autoSave.flush()
    await pageStore.deletePage(pageId)
    if (selectedPageId.value === pageId) {
      const nextPageId = pageStore.myPages[0]?.page_id
      if (nextPageId) await selectPage(nextPageId)
      else { selectedPageId.value = ''; localCollections.value = [] }
    }
  } catch (error) {
    console.error('Failed to delete page:', error)
    showAlert(error.message || 'Unknown error', 'error', t('confirm.deleteFailed'))
  }
}

const handlePageCreated = async (pageId) => {
  showCreateModal.value = false
  if (pageId) {
    await selectPage(pageId)
  }
}

const handleLogout = async () => {
  if (!await guardPageLeave()) return
  await logout()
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
  
  const itemType = currentDragType === 'collection' ? t('confirm.folder') : t('confirm.link')
  
  const confirmed = await showConfirm(
    `${t('confirm.deleteItemConfirm', { item: itemType })}`,
    { type: 'danger', title: `${t('confirm.delete')} ${itemType}`, confirmText: t('confirm.delete') }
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
  const sourcePageId = selectedPage.value?.page_id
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
      if (selectedPage.value?.page_id !== sourcePageId || localCollections.value[index]?.__idx !== sourceCollectionId) {
        throw new Error(t('collection.transferFailed'))
      }
      await pageStore.transferCollection({
        sourcePageId,
        targetPageId,
        sourceCollectionIndex: index,
        operation,
        sourceVersion: selectedPage.value.version
      })
      if (operation === 'move' && selectedPage.value?.page_id === sourcePageId) {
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
      getPage: () => selectedPage.value, getCollections: () => localCollections.value,
      collectionIndex, linkIndex, link, flush: autoSave.flush, save: pageStore.updatePage
    })
    done?.()
  } catch (error) {
    done?.(error)
  }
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

const loadSpace = async () => {
  const requestToken = authStore.token
  spaceLoadFailed.value = false; pageLoadError.value = ''
  try {
    await pageStore.fetchMySpace()
    if (pageStore.myPages.length > 0 && !selectedPageId.value) {
      const target = pageStore.myPages.find(page => page.page_id === route.query.page_id)
      await selectPage(target?.page_id || pageStore.myPages[0].page_id)
    }
  } catch (error) {
    if (authStore.expireSession(error, requestToken)) return
    console.error('Failed to fetch space:', error)
    spaceLoadFailed.value = true
    pageLoadError.value = error.message || t('page.failedToLoadPage')
  } finally {
    initialized.value = true
  }
}
onMounted(loadSpace)

watch(() => route.query.page_id, id => {
  if (initialized.value && typeof id === 'string' && pageStore.myPages.some(page => page.page_id === id)) selectPage(id)
})


watch(() => pageStore.myPages, (pages) => {
  if (!initialized.value) return
  if (pages.length > 0 && !selectedPageId.value) {
    selectPage(pages[0].page_id)
  }
})

</script>
