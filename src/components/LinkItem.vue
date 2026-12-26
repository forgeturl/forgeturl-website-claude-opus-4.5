<template>
  <div class="bookmark-row" :class="{ 'can-edit': canEdit, 'is-organizing': canEdit && organizing, 'sub-selected': activeSublink }">
    <span v-if="canDrag" class="link-drag-handle" :title="t('linkEditor.drag')">
      <Bars2Icon />
    </span>
    <component :is="effectiveUrl ? 'a' : 'span'" class="bookmark" data-bookmark :href="effectiveUrl || undefined"
      :data-ambiguous-sublinks="ambiguousSublinks ? 'true' : undefined"
      :target="effectiveUrl ? '_blank' : undefined" :rel="effectiveUrl ? 'noopener noreferrer' : undefined"
      :aria-label="label" :title="label" @click="handleClick"
      @mousedown="handleMouseDown" @mouseup="handleMouseUp" @mouseleave="handleMouseLeave"
      @touchstart="handleTouchStart" @touchend="handleTouchEnd" @touchcancel="handleTouchMove" @touchmove="handleTouchMove">
      <SiteMark :url="effectiveUrl || link.url" :title="label" />
      <span class="bookmark-title truncate">{{ highlight.before }}<mark v-if="highlight.match">{{ highlight.match }}</mark>{{ highlight.after }}</span>
      <span v-if="searchHitSubTitle" class="sub-hit-badge">{{ searchHitSubTitle }}</span>
    </component>
    <span v-if="host" class="host" aria-hidden="true">{{ host }}</span>
    <div v-if="link.sub_links?.length" ref="container" class="sub-menu"
      @mouseenter="hoverOpen" @mouseleave="hoverClose" @focusout="focusOut" @keydown.esc.stop="closeMenu">
      <button type="button" ref="trigger" class="sub-links-trigger" :aria-expanded="open"
        :aria-label="`${label} — ${link.sub_links.length} ${t('modal.subLinks')}`"
        :class="{ matched: subMatches || !!activeSublink }" :title="t('modal.subLinks')" @click="toggle">
        <span>{{ link.sub_links.length }}</span>
        <ChevronDownIcon class="sub-chevron" aria-hidden="true" />
      </button>
      <div v-if="open" class="sub-links-dropdown" :class="{ 'drop-up': dropUp }" :style="{ right: offset + 'px' }">
        <div>
          <template v-for="(sub, index) in link.sub_links" :key="index">
            <a v-if="sub.sub_url?.trim()" :href="sub.sub_url.trim()" target="_blank" rel="noopener noreferrer"
              :class="{ 'is-current': isCurrentSub(sub) }" :title="sub.sub_title">
              <span class="sub-item-main">
                <CheckIcon v-if="isCurrentSub(sub)" class="sub-item-check" aria-hidden="true" />
                <span class="sub-item-title">{{ sub.sub_title || t('collection.unnamedSubLink') }}</span>
              </span>
              <span v-if="subHost(sub.sub_url)" class="sub-item-host">{{ subHost(sub.sub_url) }}</span>
            </a>
            <span v-else role="link" aria-disabled="true" :class="{ 'is-current': isCurrentSub(sub) }" :title="sub.sub_title">
              <span class="sub-item-main">
                <CheckIcon v-if="isCurrentSub(sub)" class="sub-item-check" aria-hidden="true" />
                <span class="sub-item-title">{{ sub.sub_title || t('collection.unnamedSubLink') }}</span>
              </span>
            </span>
          </template>
        </div>
      </div>
    </div>
    <span v-else-if="reserveSubSlot" class="sub-slot-spacer" aria-hidden="true"></span>
    <button v-if="canEdit && organizing" type="button" class="icon-control edit-link"
      :aria-label="t('modal.editLink') + ' ' + label" :title="t('modal.editLink')" @click.stop="emit('edit')">
      <PencilSquareIcon />
    </button>
  </div>
</template>

<script setup>
import { Bars2Icon, CheckIcon, ChevronDownIcon, PencilSquareIcon } from '@heroicons/vue/24/outline'
import { ref, computed, watch, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { resolveBookmarkMatch } from '@/utils/bookmarkSearch'
import { activeSublinkMenuId, nextSublinkMenuId } from '@/utils/sublinkMenuState'
import SiteMark from './SiteMark.vue'

const props = defineProps({
  link: {
    type: Object,
    required: true
  },
  linkIndex: {
    type: Number,
    default: 0
  },
  canEdit: {
    type: Boolean,
    default: false
  },
  organizing: {
    type: Boolean,
    default: false
  },
  canDrag: {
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
  reserveSubSlot: {
    type: Boolean,
    default: false
  },
})

const { t } = useI18n()
const emit = defineEmits(['edit'])

const label = computed(() => props.link.title || t('collection.untitled'))
const matchInfo = computed(() => resolveBookmarkMatch(props.link, props.searchQuery, props.activeSublink))
const effectiveUrl = computed(() => matchInfo.value.targetUrl)
const matchedSub = computed(() => matchInfo.value.targetSublink)
const searchHitSubTitle = computed(() => (!props.activeSublink && matchedSub.value?.sub_title?.trim()) || '')
const subMatches = computed(() => matchInfo.value.matchedSublinks.length > 0)
const ambiguousSublinks = computed(() => Boolean(matchInfo.value.ambiguousSublinks))
const host = computed(() => {
  try {
    const domain = new URL(effectiveUrl.value).hostname.replace(/^www\./, '')
    return domain === label.value ? '' : domain
  } catch { return '' }
})

function isCurrentSub(sub) {
  return Boolean(matchedSub.value && sub === matchedSub.value)
}

function subHost(url) {
  try {
    return new URL(url?.trim()).hostname.replace(/^www\./, '')
  } catch { return '' }
}

// Keep all parts of the title as text, including user-provided markup.
const highlight = computed(() => {
  const text = label.value
  const query = props.searchQuery
  const start = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1
  if (start < 0) return { before: text }
  const end = start + query.length
  return { before: text.slice(0, start), match: text.slice(start, end), after: text.slice(end) }
})

const menuId = nextSublinkMenuId()
const container = ref(null)
const trigger = ref(null)
const open = ref(false)
const dropUp = ref(false)
const offset = ref(0)
let pinned = false
let hoverCloseTimer = null

function showMenu() {
  clearTimeout(hoverCloseTimer)
  hoverCloseTimer = null
  const rect = trigger.value.getBoundingClientRect()
  const spaceBelow = window.innerHeight - rect.bottom
  dropUp.value = spaceBelow < 250 && rect.top > spaceBelow
  offset.value = Math.min(0, rect.right - 264)
  activeSublinkMenuId.value = menuId
  open.value = true
}

function hideMenu() {
  clearTimeout(hoverCloseTimer)
  hoverCloseTimer = null
  pinned = false
  open.value = false
  if (activeSublinkMenuId.value === menuId) {
    activeSublinkMenuId.value = null
  }
  document.removeEventListener('pointerdown', outside)
}

watch(activeSublinkMenuId, (val) => {
  if (val !== menuId && open.value) {
    hideMenu()
  }
})

function outside(event) { if (!container.value?.contains(event.target)) hideMenu() }
function closeMenu() { hideMenu(); trigger.value?.focus() }
function toggle() {
  clearTimeout(hoverCloseTimer)
  hoverCloseTimer = null
  if (pinned) return hideMenu()
  pinned = true
  showMenu()
  document.addEventListener('pointerdown', outside)
}
function hoverOpen() {
  clearTimeout(hoverCloseTimer)
  hoverCloseTimer = null
  if (window.matchMedia('(hover: hover)').matches) showMenu()
}
function hoverClose() {
  if (pinned) return
  clearTimeout(hoverCloseTimer)
  hoverCloseTimer = setTimeout(() => {
    if (!pinned && !container.value?.contains(document.activeElement)) {
      open.value = false
      if (activeSublinkMenuId.value === menuId) {
        activeSublinkMenuId.value = null
      }
    }
    hoverCloseTimer = null
  }, 200)
}
function focusOut(event) { if (!container.value?.contains(event.relatedTarget)) hideMenu() }
onUnmounted(() => { clearTimeout(longPressTimer); clearTimeout(hoverCloseTimer); hideMenu() })

// Long press detection (active only in organize mode)
let longPressTimer = null
const longPressDelay = 500
let isLongPress = false

const handleMouseDown = (e) => {
  if (!props.canEdit || !props.organizing || e.button !== 0) return
  isLongPress = false
  longPressTimer = setTimeout(() => {
    isLongPress = true
    emit('edit')
  }, longPressDelay)
}

const handleMouseUp = () => {
  if (longPressTimer) {
    clearTimeout(longPressTimer)
    longPressTimer = null
  }
}

const handleMouseLeave = () => {
  if (longPressTimer) {
    clearTimeout(longPressTimer)
    longPressTimer = null
  }
}

const handleTouchStart = () => {
  if (!props.canEdit || !props.organizing) return
  isLongPress = false
  longPressTimer = setTimeout(() => {
    isLongPress = true
    emit('edit')
  }, longPressDelay)
}

const handleTouchEnd = (e) => {
  if (longPressTimer) {
    clearTimeout(longPressTimer)
    longPressTimer = null
  }
  if (isLongPress) {
    e.preventDefault()
    isLongPress = false
  }
}

const handleTouchMove = () => {
  if (longPressTimer) {
    clearTimeout(longPressTimer)
    longPressTimer = null
  }
}

const handleClick = (e) => {
  if (isLongPress) {
    e.preventDefault()
    isLongPress = false
  }
}
</script>

<style scoped>
.bookmark-row { --sub-slot: 42px; position: relative; width: 100%; max-width: 100%; display: flex; align-items: center; min-height: var(--row-height); gap: 10px; padding: 0 6px; border-radius: 7px; transition: background-color .15s var(--ease-out), border-color .15s var(--ease-out), transform .12s var(--ease-out); }
.borderless .bookmark-row { margin: 0 -6px; width: calc(100% + 12px); max-width: calc(100% + 12px); }
.bookmark-row:hover, .bookmark-row:focus-within { background: var(--hover); }
.bookmark-row:has(.bookmark:active) { transform: scale(0.985); }
.bookmark { scroll-margin-top: 85px; display: flex; align-items: center; gap: 9px; font-size: 14px; font-weight: 450; min-width: 0; flex: 1; min-height: var(--row-height); transition: color .15s var(--ease-out); }
.bookmark-title { min-width: 0; }
.sub-hit-badge {
  flex: none;
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1;
  padding: 3px 6px;
  border-radius: 999px;
  background: var(--tint);
  color: var(--ink);
  border: 1px solid var(--line);
}
.bookmark:focus-visible { outline: none; color: var(--accent); }
.bookmark-row:has(.bookmark:focus-visible) { background: var(--tint); outline: 2px solid var(--accent); }
.is-organizing .bookmark { user-select: none; }
span.bookmark { opacity: .5; }
a.bookmark:hover { color: var(--ink); }
.bookmark-row:hover :deep(.site-mark) { transform: scale(1.06); }
mark { background: #fef08a; color: #422006; border-radius: 3px; padding: 0 1px; }
.host { font-size: 12px; color: var(--host-text); opacity: 1; max-width: 39%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: right; pointer-events: none; transition: color .15s var(--ease-out); }
.bookmark-row:hover .host, .bookmark-row:focus-within .host { color: var(--ink); }
.link-drag-handle { display: inline-grid; place-items: center; flex: none; width: 22px; height: 28px; margin-left: -2px; margin-right: -4px; cursor: grab; border-radius: 5px; color: var(--muted); touch-action: none; transition: background-color .14s var(--ease-out), color .14s; }
.link-drag-handle:hover { background: color-mix(in srgb, var(--ink) 7%, transparent); color: var(--ink); }
.link-drag-handle svg { width: 15px; height: 15px; }
.icon-control { width: 28px; height: 28px; }
.icon-control svg { width: 15px; height: 15px; }
.edit-link { flex: none; position: static; margin-left: -4px; }
.sub-menu, .sub-slot-spacer { width: var(--sub-slot); flex: none; display: flex; justify-content: flex-end; align-items: center; }
.sub-menu { position: relative; }
.sub-selected .bookmark { color: var(--ink); }
.sub-links-trigger {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 38px;
  height: 22px;
  padding: 0 6px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  color: var(--muted);
  background: var(--surface);
  border: 1px solid var(--line);
  transition: background-color .15s var(--ease-out), border-color .15s var(--ease-out), color .15s var(--ease-out);
}
.sub-links-trigger::after {
  content: '';
  position: absolute;
  inset: -5px -2px;
}
.sub-chevron { width: 11px; height: 11px; transition: transform .16s var(--ease-out); }
.sub-links-trigger:hover, .sub-links-trigger[aria-expanded=true] {
  color: var(--ink);
  border-color: color-mix(in srgb, var(--ink) 22%, var(--line));
  background: var(--panel);
}
.sub-links-trigger[aria-expanded=true] .sub-chevron { transform: rotate(180deg); }
.sub-links-trigger.matched {
  background: #fef3c7;
  border-color: #f59e0b;
  color: #92400e;
}
.dark .sub-links-trigger.matched {
  background: rgba(251, 191, 36, 0.16);
  border-color: rgba(251, 191, 36, 0.4);
  color: #fbbf24;
}
.borderless .sub-links-trigger {
  background: color-mix(in srgb, var(--ink) 5%, transparent);
  border-color: transparent;
  opacity: 1;
}
.borderless .bookmark-row:hover .sub-links-trigger,
.borderless .bookmark-row:focus-within .sub-links-trigger,
.borderless .sub-links-trigger[aria-expanded=true] {
  background: var(--surface);
  border-color: var(--line);
}
.sub-links-dropdown { position: absolute; z-index: 30; top: 100%; width: min(256px, 85vw); padding-top: 5px; animation: popoverIn .15s var(--ease-out); }
.sub-links-dropdown.drop-up { top: auto; bottom: 100%; padding-top: 0; padding-bottom: 5px; }
.sub-links-dropdown > div { background: var(--panel); border: 1px solid var(--line); padding: 4px; border-radius: 10px; box-shadow: var(--shadow-md); max-height: 260px; overflow-y: auto; }
.sub-links-dropdown > div > :is(a, span[role='link']) { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 13px; line-height: 1.4; padding: 7px 10px; border-radius: 6px; transition: background-color .12s var(--ease-out), color .12s var(--ease-out); }
.sub-item-main { display: inline-flex; align-items: center; gap: 5px; min-width: 0; flex: 1; }
.sub-item-check { width: 13px; height: 13px; flex: none; color: var(--accent); }
.sub-item-title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.sub-item-host { font-size: 11.5px; color: var(--host-text); max-width: 122px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: none; }
.sub-links-dropdown > div > a:hover { background: var(--hover); color: var(--ink); }
.sub-links-dropdown > div > .is-current { background: var(--tint); color: var(--ink); }
.sub-links-dropdown > div > span[role='link'] { opacity: .55; cursor: default; }
.compact .bookmark-row {
  width: 100%;
  max-width: 100%;
  margin: 0;
  min-width: 0;
  padding: 0 6px 0 7px;
  gap: 5px;
  border-radius: 7px;
  background: var(--surface);
  border: 1px solid var(--line);
}
.borderless.compact .bookmark-row {
  background: transparent;
  border-color: var(--line);
  margin: 0;
  width: 100%;
  max-width: 100%;
}
.compact .bookmark-row:hover,
.compact .bookmark-row:focus-within {
  background: var(--hover);
  border-color: color-mix(in srgb, var(--ink) 20%, var(--line));
}
.compact .bookmark-row:has(.bookmark:focus-visible) {
  background: var(--tint);
  border-color: transparent;
}
.compact .bookmark-row:has(.sub-links-dropdown) { z-index: 25; }
.compact .host { display: none; }
.compact .sub-slot-spacer { display: none; }
.compact .sub-menu { width: auto; }
.compact .sub-links-trigger { min-width: 34px; height: 20px; padding: 0 5px; font-size: 11.5px; }
.compact .bookmark { gap: 7px; font-size: 13px; }
.compact .bookmark :deep(.site-mark) { width: 20px; height: 20px; border-radius: 5px; }
.compact .bookmark :deep(.site-mark img) { width: 16px; height: 16px; }
.compact .bookmark :deep(.monogram) { font-size: 11px; }
.compact .link-drag-handle { width: 20px; height: 24px; margin-right: -2px; }
.compact .link-drag-handle svg { width: 14px; height: 14px; }
.compact .icon-control { width: 24px; height: 24px; border-radius: 5px; }
.compact .icon-control svg { width: 14px; height: 14px; }
@media (pointer: coarse) {
  .bookmark { scroll-margin-top: 120px; }
  .host { max-width: 34%; }
  .is-organizing .host { display: none; }
  .is-organizing .sub-slot-spacer { display: none; }
  .sub-links-trigger { min-width: 40px; height: 26px; }
  .sub-links-trigger::after { inset: -8px -4px; }
  .icon-control { width: 32px; height: 34px; }
  .compact .icon-control { width: 28px; height: 30px; }
}
</style>
