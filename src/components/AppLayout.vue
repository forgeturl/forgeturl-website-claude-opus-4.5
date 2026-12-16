<template>
  <div class="workspace" :class="{ collapsed }" @keydown.esc="closeMobile">
    <header class="mobile-bar">
      <div class="flex items-center gap-2">
        <button class="icon-control" ref="menuButton" :aria-label="t('space.pages')" :aria-expanded="mobileOpen" @click="openMobile">
          <Bars3Icon />
        </button>
        <BrandLogo />
      </div>
      <ThemeButton />
    </header>
    <div v-if="mobileOpen" class="mobile-backdrop" @click="closeMobile"></div>

    <aside :class="{ visible: mobileOpen }">
      <div class="sidebar-top">
        <BrandLogo />
        <button type="button" class="icon-control desktop-toggle"
          :title="collapsed ? t('space.expandSidebar') : t('space.collapseSidebar')" @click="collapsed = !collapsed">
          <ChevronDoubleRightIcon v-if="collapsed" />
          <ChevronDoubleLeftIcon v-else />
        </button>
        <button ref="closeButton" class="icon-control mobile-close" :aria-label="t('linkEditor.close')" @click="closeMobile">
          <XMarkIcon />
        </button>
      </div>
      <div class="sidebar-label">
        <span>{{ t('space.pages') }}</span>
        <button class="icon-control" :title="t('space.createNewPage')" @click="dispatch('create-page')"><PlusIcon /></button>
      </div>
      <nav :aria-label="t('space.pages')">
        <div v-for="(page, index) in pages" :key="page.page_id" class="page-row" :class="{ selected: currentPageId === page.page_id }">
          <button type="button" class="page-name" :title="page.title || t('space.unnamedPage')"
            :aria-label="page.title || t('space.unnamedPage')" :aria-current="currentPageId === page.page_id ? 'page' : undefined"
            @click="dispatch('select-page', page.page_id)">
            <UsersIcon v-if="isSharedEntry(page)" />
            <DocumentTextIcon v-else />
            <span class="min-w-0">
              <span class="block truncate">{{ page.title || t('space.unnamedPage') }}</span>
              <span v-if="isSharedEntry(page)" class="block text-xs font-normal opacity-80">{{ t(sharedPageLabel(page)) }}</span>
            </span>
            <b>{{ index + 1 }}</b>
          </button>
          <button v-if="isSharedEntry(page)" class="icon-control remove" :disabled="!!removingPageId"
            :title="t('sharedSpace.remove')" @click="dispatch('remove-shared-page', page.page_id)"><XMarkIcon /></button>
          <button v-else-if="page.is_self" class="icon-control remove" :title="t('space.deletePage')"
            @click="dispatch('delete-page', page.page_id)"><TrashIcon /></button>
        </div>
        <p v-if="!pages.length" class="py-4 text-center text-sm text-gray-500">{{ t('space.noPages') }}</p>
      </nav>

      <div class="account">
        <RouterLink to="/profile" class="profile-entry" :title="t('pageTitles.profile')">
          <AtSymbolIcon class="size-5" />
          <span>{{ t('pageTitles.profile') }}</span>
        </RouterLink>
        <div class="preferences">
          <LanguageSwitcher />
          <ThemeButton />
        </div>
        <Popover v-slot="{ close }" class="relative">
          <PopoverButton as="template"><button type="button" class="profile" :title="userName">
            <img v-if="user?.avatar" :src="user.avatar" alt="" class="avatar">
            <span v-else class="avatar">{{ userName.charAt(0).toUpperCase() || 'U' }}</span>
            <span class="truncate">{{ userName }}</span>
            <ChevronUpDownIcon class="size-5 shrink-0 ml-auto" />
          </button></PopoverButton>
          <PopoverPanel><div class="profile-menu">
            <button @click="close(); dispatch('logout')"><ArrowLeftStartOnRectangleIcon class="size-4" /> {{ t('space.signOut') }}</button>
          </div></PopoverPanel>
        </Popover>
      </div>
    </aside>
    <main :inert="mobileOpen"><slot /></main>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'
import {
  ArrowLeftStartOnRectangleIcon, AtSymbolIcon, Bars3Icon, ChevronDoubleLeftIcon, ChevronDoubleRightIcon,
  ChevronUpDownIcon, DocumentTextIcon, PlusIcon, TrashIcon, UsersIcon, XMarkIcon,
} from '@heroicons/vue/24/outline'
import BrandLogo from './BrandLogo.vue'
import LanguageSwitcher from './LanguageSwitcher.vue'
import ThemeButton from './ThemeButton.vue'
import { isSharedEntry, sharedPageLabel } from '@/utils/sharedPages'

const props = defineProps({
  removingPageId: { type: String, default: '' },
  pages: { type: Array, default: () => [] },
  currentPageId: { type: String, default: '' },
  user: { type: Object, default: null },
})
const emit = defineEmits(['create-page', 'select-page', 'delete-page', 'remove-shared-page', 'logout'])
const { t } = useI18n()
const mobileOpen = ref(false)
const collapsed = ref(false)
const closeButton = ref(null)
const menuButton = ref(null)
const userName = computed(() => {
  const u = props.user
  return u ? u.displayName || u.display_name || u.username || u.email || 'uid:' + u.uid : ''
})
function dispatch(event, id) {
  closeMobile()
  emit(event, id)
}
function openMobile() {
  mobileOpen.value = true
  nextTick(() => closeButton.value?.focus())
}
function closeMobile() {
  if (!mobileOpen.value) return
  mobileOpen.value = false
  menuButton.value?.focus()
}
const desktop = window.matchMedia('(min-width: 768px)')
onMounted(() => desktop.addEventListener('change', closeMobile))
onUnmounted(() => desktop.removeEventListener('change', closeMobile))
</script>

<style scoped>
.workspace { --sidebar: 216px; --mobile-bar-height: 52px; min-height: 100vh; }
aside { display: flex; flex-direction: column; position: fixed; inset: 0 auto 0 0; z-index: 35; width: var(--sidebar); border-right: 1px solid var(--line); background: var(--sidebar-bg); padding: 0 12px; transition: width .2s var(--ease-out); }
main { margin-left: var(--sidebar); min-height: 100vh; background: var(--canvas); transition: margin-left .2s var(--ease-out); }
.mobile-bar, .mobile-backdrop, .mobile-close { display: none; }
.sidebar-top, .sidebar-label, .preferences, .page-row, .profile { display: flex; align-items: center; justify-content: space-between; }
.sidebar-top { min-height: 70px; padding-left: 7px; }
.desktop-toggle :deep(svg) { width: 16px; }
.sidebar-label { margin: 3px 0 5px; padding-left: 12px; color: var(--muted); font-weight: 600; letter-spacing: .05em; font-size: 12px; }
nav { flex: 1; min-height: 0; overflow-y: auto; }
.page-row { margin-bottom: 2px; color: var(--muted); border-radius: 7px; padding-right: 4px; transition: background-color .15s var(--ease-out), color .15s var(--ease-out); }
.page-row:hover, .profile:hover { background: var(--hover); color: var(--ink); }
.selected, .selected:hover { color: var(--accent); background: var(--tint); font-weight: 600; }
.page-name { display: flex; align-items: center; text-align: left; font-size: 14px; gap: 10px; flex: 1; min-width: 0; padding: 8px 0 8px 11px; border-radius: inherit; transition: transform .12s var(--ease-out); }
.page-name:active { transform: scale(0.985); }
.page-name svg { flex: none; width: 17px; height: 17px; }
.page-name b { display: none; }
.page-name:focus-visible { outline-offset: -3px; }
.remove { width: 32px; height: 32px; transition: opacity .15s var(--ease-out), background-color .15s, color .15s, transform .12s var(--ease-out); }
.remove svg { width: 16px; height: 16px; }
.remove:hover { color: #d84040; background: #e1525210; }
@media (hover: hover) { .page-row:not(:hover):not(:focus-within) .remove { opacity: 0; pointer-events: none; } }
.profile-entry { display: flex; align-items: center; gap: 10px; padding: 9px 10px; margin-bottom: 4px; border-radius: 8px; font-weight: 550; font-size: 14px; color: var(--muted); transition: background-color .15s var(--ease-out), color .15s var(--ease-out); }
.profile-entry svg { color: var(--muted); transition: color .15s var(--ease-out); }
.profile-entry:hover { color: var(--ink); background: var(--hover); }
.profile-entry:hover svg { color: var(--ink); }
.account { padding: 12px 0 max(16px, env(safe-area-inset-bottom)); border-top: 1px solid var(--line); }
.preferences { padding: 0 4px; margin-bottom: 4px; }
.profile { width: 100%; padding: 8px; border-radius: 8px; font-size: 14px; font-weight: 550; gap: 10px; transition: background-color .15s var(--ease-out); }
.avatar { display: grid; flex: none; place-items: center; width: 32px; height: 32px; object-fit: cover; border-radius: 50%; background: var(--hover); border: 1px solid var(--line); color: var(--ink); font-size: 13px; }
.profile-menu { position: absolute; left: 0; bottom: calc(100% + 8px); border-radius: 10px; padding: 5px; min-width: 160px; background: var(--panel); border: 1px solid var(--line); box-shadow: var(--shadow-md); animation: popoverIn .16s var(--ease-out); }
.profile-menu button { display: flex; align-items: center; gap: 10px; padding: 10px; width: 100%; border-radius: 8px; color: #e24d4d; font-size: 14px; }
.profile-menu button:hover { background: #e1525210; }
@media (min-width: 768px) {
  .collapsed { --sidebar: 68px; }
  .collapsed aside { padding: 0 8px; }
  .collapsed :is(.brand-logo,.sidebar-label span,.page-name svg,.page-name span,.remove,.profile .truncate,.profile svg,.profile-entry span) { display: none; }
  .collapsed :is(.sidebar-top,.sidebar-label,.page-name,.page-row,.preferences,.profile-entry) { justify-content: center; padding-inline: 0; }
  .collapsed .page-name b { display: block; }
  .collapsed .preferences { flex-direction: column; gap: 6px; }
}
@media (max-width: 767px) {
  main { margin: 0; }
  .mobile-bar { position: sticky; top: 0; z-index: 25; display: flex; align-items: center; justify-content: space-between; background: var(--panel); border-bottom: 1px solid var(--line); height: var(--mobile-bar-height); padding: 0 10px; }
  .mobile-close { display: inline-flex; }
  .mobile-backdrop { display: block; position: fixed; inset: 0; background: #17192266; z-index: 30; }
  aside { display: none; width: min(86vw,310px); }
  aside.visible { display: flex; }
  .desktop-toggle { display: none; }
  .sidebar-top { min-height: 62px; }
  .page-name { padding-block: 12px; }
}
</style>
