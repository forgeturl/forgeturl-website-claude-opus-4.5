<template>
  <div class="bookmark-row" :class="{ 'can-edit': canEdit, 'sub-selected': activeSublink }">
    <span v-if="canEdit" class="link-drag-handle" :title="t('linkEditor.drag')">
      <Bars2Icon />
    </span>
    <component :is="effectiveUrl ? 'a' : 'span'" class="bookmark" data-bookmark :href="effectiveUrl || undefined"
      :target="effectiveUrl ? '_blank' : undefined" :rel="effectiveUrl ? 'noopener noreferrer' : undefined"
      :aria-label="label" :title="label" @click="handleClick"
      @mousedown="handleMouseDown" @mouseup="handleMouseUp" @mouseleave="handleMouseLeave"
      @touchstart="handleTouchStart" @touchend="handleTouchEnd" @touchcancel="handleTouchMove" @touchmove="handleTouchMove">
      <SiteMark :url="effectiveUrl || link.url" :title="label" />
      <span class="truncate">{{ highlight.before }}<mark v-if="highlight.match">{{ highlight.match }}</mark>{{ highlight.after }}</span>
    </component>
    <span v-if="host" class="host" aria-hidden="true">{{ host }}</span>
    <div v-if="link.sub_links?.length" ref="container" class="sub-menu"
      @mouseenter="hoverOpen" @mouseleave="hoverClose" @focusout="focusOut" @keydown.esc.stop="closeMenu">
      <button type="button" ref="trigger" class="icon-control sub-links-trigger" :aria-expanded="open"
        :class="{ matched: subMatches }" :title="t('modal.subLinks')" @click="toggle">
        <SparklesIcon />
      </button>
      <div v-if="open" class="sub-links-dropdown" :style="{ right: offset + 'px' }">
        <div>
          <template v-for="(sub, index) in link.sub_links" :key="index">
            <a v-if="sub.sub_url?.trim()" :href="sub.sub_url.trim()" target="_blank" rel="noopener noreferrer" :title="sub.sub_title">
              {{ sub.sub_title || t('collection.unnamedSubLink') }}
            </a>
            <span v-else role="link" aria-disabled="true" :title="sub.sub_title">
              {{ sub.sub_title || t('collection.unnamedSubLink') }}
            </span>
          </template>
        </div>
      </div>
    </div>
    <button v-if="canEdit" type="button" class="icon-control edit-link"
      :aria-label="t('modal.editLink') + ' ' + label" :title="t('modal.editLink')" @click.stop="emit('edit')">
      <PencilSquareIcon />
    </button>
  </div>
</template>

<script setup>
import { Bars2Icon, PencilSquareIcon, SparklesIcon } from '@heroicons/vue/24/outline'
import { ref, computed, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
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
  searchQuery: {
    type: String,
    default: ''
  },
  activeSublink: {
    type: String,
    default: ''
  },
})

const { t } = useI18n()
const emit = defineEmits(['edit'])

const label = computed(() => props.link.title || t('collection.untitled'))
const effectiveUrl = computed(() => {
  if (!props.activeSublink) return props.link.url?.trim()
  return props.link.sub_links?.find(sub => sub.sub_title?.trim() === props.activeSublink)?.sub_url?.trim()
})
const host = computed(() => {
  try {
    const domain = new URL(effectiveUrl.value).hostname.replace(/^www\./, '')
    return domain === label.value ? '' : domain
  } catch { return '' }
})

// Keep all parts of the title as text, including user-provided markup.
const highlight = computed(() => {
  const text = label.value
  const query = props.searchQuery
  const start = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1
  if (start < 0) return { before: text }
  const end = start + query.length
  return { before: text.slice(0, start), match: text.slice(start, end), after: text.slice(end) }
})
const subMatches = computed(() => {
  const term = props.searchQuery.toLowerCase()
  return term && props.link.sub_links?.some(sub =>
    sub.sub_title?.toLowerCase().includes(term) || sub.sub_url?.toLowerCase().includes(term))
})

const container = ref(null)
const trigger = ref(null)
const open = ref(false)
const offset = ref(0)
let pinned = false
function showMenu() {
  const right = trigger.value.getBoundingClientRect().right
  offset.value = Math.min(0, right - 222)
  open.value = true
}
function hideMenu() {
  pinned = false
  open.value = false
  document.removeEventListener('pointerdown', outside)
}
function outside(event) { if (!container.value?.contains(event.target)) hideMenu() }
function closeMenu() { hideMenu(); trigger.value?.focus() }
function toggle() {
  if (pinned) return hideMenu()
  pinned = true
  showMenu()
  document.addEventListener('pointerdown', outside)
}
function hoverOpen() { if (window.matchMedia('(hover: hover)').matches) showMenu() }
function hoverClose() { if (!pinned && !container.value?.contains(document.activeElement)) hideMenu() }
function focusOut(event) { if (!container.value?.contains(event.relatedTarget)) hideMenu() }
onUnmounted(() => { clearTimeout(longPressTimer); hideMenu() })

// Long press detection
let longPressTimer = null
const longPressDelay = 500
let isLongPress = false

// Mouse handlers (desktop)
const handleMouseDown = (e) => {
  if (!props.canEdit) return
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

// Touch handlers (mobile)
const handleTouchStart = (e) => {
  if (!props.canEdit) return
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
  
  // Prevent navigation if it was a long press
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

// Click handler - prevent navigation if long press triggered
const handleClick = (e) => {
  if (isLongPress) {
    e.preventDefault()
    isLongPress = false
  }
  // Otherwise, let the default <a> behavior happen (navigate to link)
}
</script>

<style scoped>
.bookmark-row { position: relative; width: 100%; max-width: 100%; display: flex; align-items: center; min-height: var(--row-height); gap: 3px; padding: 0 6px; border-radius: 7px; transition: background-color .15s var(--ease-out), border-color .15s var(--ease-out), transform .12s var(--ease-out); }
.bookmark-row:hover, .bookmark-row:focus-within { background: var(--hover); }
.bookmark-row:has(.bookmark:active) { transform: scale(0.985); }
.bookmark { scroll-margin-top: 85px; display: flex; align-items: center; gap: 9px; font-size: 14px; font-weight: 450; min-width: 0; flex: 1; min-height: var(--row-height); transition: color .15s var(--ease-out); }
.bookmark:focus-visible { outline: none; color: var(--accent); }
.bookmark-row:has(.bookmark:focus-visible) { background: var(--tint); outline: 2px solid var(--accent); }
.can-edit .bookmark { user-select: none; }
span.bookmark { opacity: .5; }
a.bookmark:hover { color: var(--ink); }
.bookmark-row:hover :deep(.site-mark) { transform: scale(1.06); }
mark { background: #fef08a; color: #422006; border-radius: 3px; padding: 0 1px; }
.host { font-size: 12px; color: var(--muted); max-width: 39%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; pointer-events: none; }
.link-drag-handle { display: grid; place-items: center; position: absolute; z-index: 1; left: 6px; width: 26px; height: 30px; cursor: grab; background: var(--hover); border-radius: 5px; color: var(--muted); touch-action: none; transition: opacity .15s var(--ease-out), color .15s; }
.link-drag-handle:hover { color: var(--ink); }
.link-drag-handle svg { width: 16px; }
.bookmark-row:not(:hover) .link-drag-handle { opacity: 0; }
.icon-control { width: 28px; height: 28px; }
.icon-control svg { width: 15px; height: 15px; }
.sub-links-trigger, .sub-selected .bookmark { color: #b45309; }
.dark .sub-links-trigger, .dark .sub-selected .bookmark { color: #fbbf24; }
.sub-links-trigger svg { transition: transform .18s var(--ease-out); }
.sub-links-trigger:hover svg, .sub-links-trigger[aria-expanded=true] svg { transform: scale(1.12) rotate(8deg); }
.sub-links-trigger.matched { background: #fef08a; color: #713f12; }
.sub-menu { position: relative; margin-left: auto; display: flex; }
.sub-links-dropdown { position: absolute; z-index: 15; top: 100%; width: min(210px, 85vw); padding-top: 4px; animation: popoverIn .15s var(--ease-out); }
.sub-links-dropdown > div { background: var(--panel); border: 1px solid var(--line); padding: 4px; border-radius: 10px; box-shadow: var(--shadow-md); max-height: 240px; overflow-y: auto; }
.sub-links-dropdown :is(a,span) { display: block; font-size: 13.5px; line-height: 1.4; padding: 8px 10px; border-radius: 6px; overflow-wrap: anywhere; transition: background-color .12s var(--ease-out), color .12s var(--ease-out); }
.sub-links-dropdown a:hover { background: var(--hover); color: var(--ink); }
.sub-links-dropdown span { opacity: .55; cursor: default; }
.compact .bookmark-row {
  width: 100%;
  min-width: 0;
  padding: 0 6px 0 7px;
  gap: 2px;
  border-radius: 7px;
  background: var(--surface);
  border: 1px solid var(--line);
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
.compact .bookmark-row:has(.sub-links-dropdown) { z-index: 20; }
.compact .host { display: none; }
.compact .bookmark { gap: 7px; font-size: 13px; }
.compact .bookmark :deep(.site-mark),
.compact .bookmark :deep(.monogram) { width: 20px; height: 20px; border-radius: 5px; }
.compact .bookmark :deep(.site-mark img) { width: 16px; height: 16px; }
.compact .bookmark :deep(.monogram) { font-size: 11px; background: var(--panel); border: 1px solid var(--line); }
.compact .link-drag-handle { left: 5px; width: 24px; height: 24px; background: var(--hover); }
.compact .link-drag-handle svg { width: 15px; }
.compact .icon-control { width: 24px; height: 24px; border-radius: 5px; }
.compact .icon-control svg { width: 14px; height: 14px; }
@media (hover: hover) {
  .edit-link { transition: opacity .15s var(--ease-out), background-color .15s, color .15s, transform .12s var(--ease-out); }
  .bookmark-row:not(:hover):not(:focus-within) .edit-link { opacity: 0; pointer-events: none; }
  .compact .bookmark-row .edit-link {
    position: absolute;
    z-index: 1;
    right: 32px;
    background: var(--hover);
    box-shadow: -8px 0 8px -2px var(--hover);
  }
  .compact .bookmark-row:not(:has(.sub-menu)) .edit-link { right: 6px; }
  .compact .bookmark-row .edit-link:hover { background: color-mix(in srgb, var(--ink) 8%, var(--hover)); color: var(--ink); }
  .compact .bookmark-row:has(.bookmark:focus-visible) .edit-link { background: var(--tint); box-shadow: -8px 0 8px -2px var(--tint); }
  .can-edit:not(:has(.sub-menu)) .host { margin-right: -30px; }
  .can-edit:is(:hover,:focus-within):not(:has(.sub-menu)) .host { visibility: hidden; }
}
@media (pointer: coarse) {
  .link-drag-handle { position: static; opacity: 1 !important; background: transparent; width: 22px; margin-left: -6px; color: var(--muted); }
  .compact .link-drag-handle { width: 20px; height: 32px; margin-left: -4px; background: transparent; }
  .compact .bookmark-row .edit-link { position: static; background: transparent; box-shadow: none; }
  .bookmark { scroll-margin-top: 120px; }
  .icon-control { width: 32px; height: 36px; }
  .compact .icon-control { width: 28px; height: 32px; }
  .can-edit .host { display: none; }
}
</style>
