<template>
  <WorkspaceSignIn v-if="expired" />
  <div v-else class="editor">
    <header class="tools"><div>
      <RouterLink class="back" to="/my"><ChevronLeftIcon />{{ t('workspace') }}</RouterLink>
      <ThemeButton />
      <button type="button" class="btn preview-switch" @click="preview = !preview">{{ t(preview ? 'edit' : 'preview') }}</button>
      <button v-if="ready" type="button" class="btn btn-primary" :disabled="busy || (!!live && !dirty)" @click="publish">
        {{ t(saving ? 'saving' : live ? 'update' : 'publish') }}
      </button>
    </div></header>
    <div v-if="!ready" role="status" class="text-center my-24">
      {{ t(loading ? 'loading' : 'failed') }}
      <button v-if="!loading" class="btn btn-primary ml-3" @click="load">{{ t('retry') }}</button>
    </div>
    <main v-else :class="{ showing: preview }">
      <section class="fields" :inert="busy">
        <div class="heading">
          <h1>{{ t('profile') }}</h1>
          <span :class="{ live }">{{ t(live ? 'live' : 'unpublished') }}</span>
        </div>
        <p class="intro">{{ t('intro') }}</p>
        <div v-if="live" class="live-bar">
          <a :href="'/@' + live" target="_blank" rel="noopener">@{{ live }} <ArrowUpRightIcon /></a>
          <ProfileShare :handle="live" />
          <button type="button" class="hide" @click="hide">{{ t('hide') }}</button>
        </div>
        <div class="block-panel">
          <h2>{{ t('identity') }}</h2>
          <div class="photo-row">
            <img v-if="model.avatar" :src="model.avatar" alt="">
            <span v-else :style="{ background: themes[model.theme] }">{{ Array.from(model.name || model.handle || '@')[0].toUpperCase() }}</span>
            <input ref="photo" type="file" hidden accept="image/jpeg,image/png,image/webp" @change="upload">
            <button type="button" class="outline-btn" @click="photo.click()"><CameraIcon />{{ t(model.avatar ? 'change' : 'upload') }}</button>
            <button v-if="model.avatar" type="button" class="subtle" @click="model.avatar = ''">{{ t('remove') }}</button>
          </div>
          <label>{{ t('handle') }}
            <div class="address input">
              <span>forgeturl.com/@</span>
              <input ref="handleField" :value="model.handle" data-field="handle" spellcheck="false" autocomplete="off" autocapitalize="none"
                placeholder="username" maxlength="30" @input="setHandle">
            </div>
            <small>{{ t('handleHint') }}</small>
          </label>
          <label>{{ t('name') }}
            <input ref="nameField" v-model="model.name" data-field="name" class="input" maxlength="40" :placeholder="t('nameHint')">
          </label>
          <label>{{ t('bio') }}<span class="counter">{{ model.bio.length }}/160</span>
            <textarea v-model="model.bio" rows="2" class="input" maxlength="160" :placeholder="t('bioHint')" />
          </label>
          <div class="palette" role="group" :aria-label="t('theme')">
            <b>{{ t('theme') }}</b>
            <button v-for="(color, id) in themes" :key="id" type="button" :style="{ '--swatch': color }" :title="t(id)"
              :aria-pressed="model.theme === id" @click="model.theme = id"><CheckIcon v-if="model.theme === id" /></button>
          </div>
        </div>
        <div class="block-panel">
          <div class="link-heading">
            <h2>{{ t('links') }} <span>{{ model.links.length }}/40</span></h2>
            <button v-if="model.links.length" type="button" class="add" :disabled="model.links.length >= 40" @click="editing = -1"><PlusIcon />{{ t('add') }}</button>
          </div>
          <TransitionGroup tag="ol" name="link-list">
            <li v-for="(link, i) in model.links" :key="link.platform + link.value">
              <button type="button" class="link-button" @click="editing = i">
                <PlatformIcon :id="link.platform" />
                <span class="min-w-0 flex-1">
                  <b>{{ link.label || title(platforms[link.platform]) }}</b>
                  <small class="truncate">{{ linkCaption(link) }}</small>
                </span>
                <PencilSquareIcon class="pencil" />
              </button>
              <button type="button" class="icon-control" :title="t('moveUp')" :disabled="!i" @click="move(i,-1)"><ChevronUpIcon /></button>
              <button type="button" class="icon-control" :title="t('moveDown')" :disabled="i === model.links.length - 1" @click="move(i,1)"><ChevronDownIcon /></button>
            </li>
          </TransitionGroup>
          <button v-if="!model.links.length" type="button" class="empty-add" @click="editing = -1">
            <PlusIcon />{{ t('noLinks') }}
          </button>
        </div>
        <p class="privacy"><LockClosedIcon />{{ t('privacy') }}</p>
      </section>
      <aside>
        <div class="preview-bar">
          <DevicePhoneMobileIcon />{{ t('preview') }}
          <span v-if="dirty">{{ t('changed') }}</span>
        </div>
        <div class="profile-surface" :style="{ '--tone': themes[model.theme] }">
          <ProfileCard :profile="model" preview>
            <button class="empty-add" @click="editing = -1"><PlusIcon />{{ t('add') }}</button>
          </ProfileCard>
        </div>
      </aside>
    </main>
    <LinkDialog v-if="editing !== null" :links="model.links" :index="editing" @save="updateLink" @close="editing = null" @remove="updateLink(null)" />
    <div v-if="notice" class="toast" :class="{ error: failed }" role="status">
      <span>{{ notice }}</span>
      <button class="icon-control" :aria-label="t('cancel')" @click="notice = ''"><XMarkIcon /></button>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import {
  ArrowUpRightIcon, CameraIcon, CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronUpIcon,
  DevicePhoneMobileIcon, LockClosedIcon, PencilSquareIcon, PlusIcon, XMarkIcon
} from '@heroicons/vue/24/outline'
import { storage } from '@/utils/storage'
import { STORAGE_KEYS } from '@/utils/config'
import { useAuthStore } from '@/stores/auth'
import ThemeButton from '@/components/ThemeButton.vue'
import WorkspaceSignIn from '@/components/WorkspaceSignIn.vue'
import LinkDialog from '@/profile/LinkDialog.vue'
import PlatformIcon from '@/profile/PlatformIcon.vue'
import ProfileCard from '@/profile/ProfileCard.vue'
import ProfileShare from '@/profile/ProfileShare.vue'
import { loadProfile, saveProfile } from '@/profile/api'
import { avatarFromFile } from '@/profile/avatar'
import { validHandle, platforms, themes, linkCaption } from '@/profile/platforms'
import { useProfileText } from '@/profile/text'
import '@/profile/surface.css'

const { t, title } = useProfileText()
const auth = useAuthStore()
const model = ref({ name: '', handle: '', theme: 'blue', avatar: '', bio: '', links: [] })
const baseline = ref('')
const savedHandle = ref('')
const live = ref('')
const revision = ref(0)
const loading = ref(true)
const ready = ref(false)
const expired = ref(false)
const saving = ref(false)
const uploading = ref(false)
const busy = computed(() => saving.value || uploading.value)
const preview = ref(false)
const editing = ref(null)
const notice = ref('')
const failed = ref(false)
const dirty = computed(() => ready.value && JSON.stringify(model.value) !== baseline.value)
const handleField = ref(null)
const nameField = ref(null)
const photo = ref(null)
let timeout

function notify(key, error = false) {
  clearTimeout(timeout)
  failed.value = error
  notice.value = t(key)
  timeout = setTimeout(() => { notice.value = '' }, error ? 6500 : 3500)
}
async function load() {
  loading.value = true
  const token = auth.token
  try {
    const { revision: version, published, ...profile } = await loadProfile()
    if (auth.token !== token || !Number.isInteger(version)) return
    if (version) model.value = profile
    revision.value = version
    savedHandle.value = profile.handle || ''
    live.value = published ? profile.handle : ''
    baseline.value = JSON.stringify(model.value)
    ready.value = true
  } catch (err) { expired.value = auth.expireSession(err, token) }
  finally { loading.value = false }
}
function setHandle(event) {
  event.target.value = event.target.value.toLowerCase().replace(/^@/, '').trim()
  model.value.handle = event.target.value
}
async function upload(event) {
  const file = event.target.files?.[0]
  if (!file) return
  event.target.value = ''
  uploading.value = true
  try { model.value.avatar = await avatarFromFile(file) }
  catch { notify('avatarError', true) }
  finally { uploading.value = false }
}
function updateLink(link) {
  if (editing.value === -1) model.value.links.push(link)
  else if (link) model.value.links.splice(editing.value, 1, link)
  else model.value.links.splice(editing.value, 1)
  editing.value = null
}
function move(index, step) {
  const links = model.value.links
  links.splice(index + step, 0, ...links.splice(index, 1))
}
async function invalid(key, field) {
  preview.value = false
  notify(key, true)
  await nextTick()
  field?.value?.focus()
}
function publish() {
  if (!validHandle(model.value.handle)) return invalid('handleError', handleField)
  if (!model.value.name.trim()) return invalid('identityError', nameField)
  if (!model.value.links.length) { editing.value = -1; return }
  if (savedHandle.value && model.value.handle !== savedHandle.value && !window.confirm(t('confirmRename'))) return
  model.value.name = model.value.name.trim()
  model.value.bio = model.value.bio.trim()
  persist('publish')
}
function hide() {
  if (window.confirm(t('confirmHide'))) persist('hide')
}
async function persist(action) {
  if (busy.value) return
  const token = auth.token
  // Another tab may have signed in to a different account since this form loaded.
  if (!token || storage.get(STORAGE_KEYS.TOKEN) !== token) { notify('changedElsewhere', true); return }
  saving.value = true
  try {
    const response = await saveProfile({ action, revision: revision.value, ...(action === 'publish' ? model.value : {}) })
    if (auth.token !== token) return
    revision.value = response.revision
    live.value = response.published ? model.value.handle : ''
    if (response.published) {
      savedHandle.value = model.value.handle
      baseline.value = JSON.stringify(model.value)
    }
    notify(response.published ? 'saved' : 'hidden')
  } catch (err) {
    if (auth.expireSession(err, token)) { expired.value = true; return }
    const keys = { taken: 'taken', changed: 'changedElsewhere', handle: 'handleError', links: 'linksError', link: 'linkError', avatar: 'avatarError', duplicate: 'duplicate', identity: 'identityError' }
    const field = ['taken', 'handle'].includes(err.message) ? handleField : null
    await nextTick()
    invalid(Object.hasOwn(keys, err.message) ? keys[err.message] : 'saveError', field)
  } finally { saving.value = false }
}
function beforeUnload(event) {
  if (dirty.value && !expired.value) { event.preventDefault(); event.returnValue = true }
}
onBeforeRouteLeave(() => expired.value || !dirty.value || window.confirm(t('discard')))
onMounted(() => {
  load()
  window.addEventListener('beforeunload', beforeUnload)
})
onUnmounted(() => {
  clearTimeout(timeout)
  window.removeEventListener('beforeunload', beforeUnload)
})
</script>

<style scoped src="../profile/editor.css"></style>
