<template>
  <div class="board-page min-h-screen bg-[var(--canvas)]">
    <nav class="sticky top-0 z-20 border-b border-[var(--line)] bg-[var(--panel)]">
      <div class="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-8">
        <BrandLogo />
        <span v-if="pageConf" class="rounded-md bg-brand-50 px-2 py-1 text-xs font-medium text-brand-700 dark:bg-brand-900 dark:text-brand-200">
          {{ pageConf.read_only ? t('page.readOnly') : pageConf.can_edit ? t('page.editable') : t('page.view') }}
        </span>
        <div class="ml-auto flex items-center gap-1">
          <LanguageSwitcher />
          <ThemeButton />
        </div>
        <SharedSpaceAction v-if="/^[REA]/.test(String(route.params.pageId || ''))" class="w-full sm:w-auto max-sm:[&>button]:w-full" :page-id="String(route.params.pageId)" :page="page" :before-action="autoSave.flush" :unavailable="loading || !!error && !needLogin" />
      </div>
    </nav>
    <SaveStatus :saving="autoSave.isSaving.value" :saved="autoSave.showSavedMessage.value" :error="autoSave.saveError.value" @retry="retrySave" />
    <main class="board !max-w-7xl" :class="{ compact, borderless: boardStyle === 'borderless', 'style-card': boardStyle === 'card' }">
      <!-- Loading -->
      <div v-if="loading" class="flex justify-center py-24">
        <div class="animate-spin rounded-full h-10 w-10 border-2 border-gray-900 border-t-transparent"></div>
      </div>

      <!-- Need Login -->
      <div v-else-if="needLogin" class="text-center py-24">
        <div class="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <h3 class="text-lg font-medium text-gray-900 dark:text-slate-100 mb-2">{{ t('auth.loginRequired') }}</h3>
        <p class="text-gray-500 mb-6">{{ t('auth.pleaseLogin') }}</p>
        <button @click="goToLogin" class="btn btn-primary">{{ t('auth.login') }}</button>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="text-center py-24">
        <div class="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <h3 class="text-lg font-medium text-gray-900 dark:text-slate-100 mb-2">{{ t('page.loadFailed') }}</h3>
        <p class="text-gray-500 mb-6">{{ error }}</p>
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
        >
          <button v-if="pageConf?.can_edit && !authStore.isLoggedIn" class="btn-compact btn-primary" @click="goToLogin">
            {{ t('sharedSpace.loginToEdit') }}
          </button>
        </BoardHeader>

        <!-- Collections Grid -->
        <div ref="collectionsGridRef" class="collections-grid">
          <LinkCollection
            v-for="(collection, index) in localCollections"
            :key="collection.__idx"
            :collection="collection"
            :collectionIndex="index"
            :page-key="page?.page_id"
            :canEdit="canEdit"
            :organizing="canEdit && organizing"
            :searchQuery="searchQuery"
            :activeSublink="activeSublink"
            :folderStyle="folderStyle"
            :transfer-label="t('collection.duplicateCollection')"
            @update-title="(title, done) => updateCollectionTitle(index, title, done)"
            @update-link="(linkIndex, link, done) => updateLink(index, linkIndex, link, done)"
            @links-changed="(links) => updateCollectionLinks(index, links)"
            @link-drag-start="handleLinkDragStart"
            @link-drag-end="handleLinkDragEnd"
            @transfer-collection="copyCollection(index)"
            @add-link="openAddLink(collection.__idx)"
          />
        </div>

        <!-- Page Info -->
        <div v-if="page.update_time" class="mt-8 pt-6 border-t border-gray-200 dark:border-slate-700 text-sm text-gray-500 dark:text-slate-400">
          <p>{{ t('page.updated') }} {{ formatDate(page.update_time) }}</p>
        </div>
      </div>
    </main>

    <AddLinkModal
      v-if="canEdit"
      v-model:show="showAddLinkModal"
      :draft-scope="page?.page_id || ''"
      :collections="localCollections"
      :locked-collection-id="addLinkCollectionId"
      @add="handleAddNewLink"
      @batch-add="handleBatchAddLinks"
    />
  </div>
</template>

<script setup>
import BoardHeader from '@/components/BoardHeader.vue'
import { useBoardView } from '@/composables/useBoardView'
import { useMasonryGrid } from '@/composables/useMasonryGrid'
import BrandLogo from '@/components/BrandLogo.vue'
import LanguageSwitcher from '@/components/LanguageSwitcher.vue'
import ThemeButton from '@/components/ThemeButton.vue'
import SaveStatus from '@/components/SaveStatus.vue'
import SharedSpaceAction from '@/components/SharedSpaceAction.vue'
import { persistPageMutation, appendLinks } from '@/utils/pageMutation'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import { persistLinkEdit } from '@/utils/linkEditor'
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { getPage, updatePage } from '@/api/space'
import { useAutoSave } from '@/composables/useAutoSave'
import { resolveNextPageVersion } from '@/utils/pageVersion'
import { completeLinkDrop } from '@/utils/linkDrag'
import { useAuthStore } from '@/stores/auth'
import LinkCollection from '@/components/LinkCollection.vue'
import AddLinkModal from '@/components/AddLinkModal.vue'
import {
  ensureCollectionsIdx,
  ensureLinkIdx,
  createEmptyCollection,
  cloneCollectionWithNewIds,
  stripCollectionsForSave
} from '@/utils/collections'

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const authStore = useAuthStore()

const page = ref(null)
const loading = ref(false)
const error = ref('')
const needLogin = ref(false)

const { searchQuery, activeSublink, compact, folderStyle, boardStyle } = useBoardView(() => route.params.pageId)
const organizing = ref(false)
const isDragging = ref(false)
let dragLinkIdx = null
watch(() => route.params.pageId, () => { organizing.value = false })
const collectionsGridRef = ref(null)
useMasonryGrid(collectionsGridRef, [compact, boardStyle, searchQuery, activeSublink, organizing], { paused: isDragging })

// Page config
const pageConf = computed(() => page.value?.page_conf)

// Link capability and the current login session must both permit editing.
const canEdit = computed(() => !!pageConf.value?.can_edit && authStore.isLoggedIn)

// Local collections for editing
const localCollections = ref([])
const showAddLinkModal = ref(false)
const addLinkCollectionId = ref(null)
const openAddLink = (collectionId) => {
  if (!canEdit.value) return
  addLinkCollectionId.value = collectionId
  showAddLinkModal.value = true
}

// Auto save functionality
const savePageSnapshot = async (payload) => {
  if (!authStore.isLoggedIn) throw Object.assign(new Error(t('auth.loginRequired')), { code: 40001 })
  const result = await updatePage(payload)
  const nextVersion = resolveNextPageVersion(result?.version, payload.version)

  if (page.value?.page_id === payload.page_id) {
    page.value.version = nextVersion
    if (result?.update_time) page.value.update_time = result.update_time
  }

  return { ...(result || {}), version: nextVersion }
}
const autoSave = useAutoSave(savePageSnapshot)

const saveMutation = (mutate) => persistPageMutation({
  getPage: () => page.value, getCollections: () => localCollections.value,
  commit: (draft) => {
    page.value.title = draft.title; page.value.brief = draft.brief
    page.value.collections = JSON.parse(JSON.stringify(draft.collections))
    localCollections.value = ensureCollectionsIdx(draft.collections)
  },
  flush: autoSave.flush, save: savePageSnapshot, mutate
})
const completeMutation = async (mutate, done) => {
  try { await saveMutation(mutate); done?.() } catch (error) { done?.(error) }
}
const retrySave = async () => { try { await autoSave.flush() } catch { /* status retains the error */ } }
const guardPageLeave = async () => {
  try { await autoSave.flush(); return true } catch { return false }
}
onBeforeRouteLeave(guardPageLeave)
onBeforeRouteUpdate(guardPageLeave)

const queueAutoSave = () => {
  if (!page.value || !canEdit.value) return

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

// Format date
const formatDate = (timestamp) => {
  if (!timestamp) return '-'
  const date = new Date(timestamp * 1000)
  return date.toLocaleString(locale.value)
}

const goToLogin = () => {
  router.push({
    path: '/',
    query: { redirect: route.fullPath }
  })
}

// Load page
let pageRequest = 0
const loadPage = async () => {
  const request = ++pageRequest
  const pageId = route.params.pageId
  if (!pageId) {
    error.value = t('page.pageIdNotExist')
    return
  }

  loading.value = true
  error.value = ''
  needLogin.value = false

  try {
    const data = await getPage(pageId)
    if (request === pageRequest) page.value = data.page || data
  } catch (err) {
    if (request !== pageRequest) return
    console.error('Load page error:', err)
    if (err.code === 40001) {
      needLogin.value = true
      error.value = t('auth.pleaseLogin')
    } else {
      error.value = err.message || t('page.noAccessHint')
    }
  } finally {
    if (request === pageRequest) loading.value = false
  }
}

// ==================== Collection Operations ====================

// Update collection title
const updateCollectionTitle = (index, title, done) => completeMutation(draft => {
  if (!draft.collections[index]) throw new Error('Folder is no longer available')
  draft.collections[index].title = title
}, done)

// Update collection links
const updateCollectionLinks = (index, links) => {
  if (!canEdit.value) return
  localCollections.value[index].links = links
  queueAutoSave()
}

const handleLinkDragStart = ({ linkIdx }) => {
  isDragging.value = true
  dragLinkIdx = linkIdx ?? null
}

const handleLinkDragEnd = (evt) => {
  if (completeLinkDrop(localCollections.value, dragLinkIdx, evt)) queueAutoSave()
  isDragging.value = false
  dragLinkIdx = null
}

// Update link
const updateLink = async (collectionIndex, linkIndex, link, done) => {
  try {
    await persistLinkEdit({
      getPage: () => page.value, getCollections: () => localCollections.value,
      collectionIndex, linkIndex, link, flush: autoSave.flush, save: savePageSnapshot
    })
    done?.()
  } catch (error) {
    done?.(error)
  }
}

// Add links to the collection selected by its stable identity.
const handleAddNewLink = ({ link, collectionIndex, collectionId, newCollectionName }, done) => completeMutation(draft => {
  appendLinks(draft.collections, { links: [ensureLinkIdx({ ...link })], collectionIndex, collectionId, newCollectionName }, createEmptyCollection)
}, done)

const handleBatchAddLinks = ({ links, collectionIndex, collectionId, newCollectionName }, done) => completeMutation(draft => {
  appendLinks(draft.collections, { links: links.map(link => ensureLinkIdx({ ...link })), collectionIndex, collectionId, newCollectionName }, createEmptyCollection)
}, done)

// Copy collection
const copyCollection = (index) => {
  if (!canEdit.value) return
  const original = localCollections.value[index]
  const copy = cloneCollectionWithNewIds(original)
  copy.title = original.title ? `${original.title} ${t('collection.copy')}` : t('collection.copy')
  
  localCollections.value.splice(index + 1, 0, copy)
  queueAutoSave()
}

watch(() => route.params.pageId, loadPage, { immediate: true })

</script>
