<template>
  <div 
    class="group flex items-center gap-1 relative max-w-full"
    :class="{ 'cursor-grab': canEdit }"
  >
    <!-- Drag Handle (visible on hover in edit mode) -->
    <div 
      v-if="canEdit"
      class="link-drag-handle flex-shrink-0 w-4 h-4 flex items-center justify-center cursor-grab opacity-0 group-hover:opacity-100 transition-opacity -ml-5"
    >
      <svg class="w-3 h-3 text-gray-300 dark:text-slate-500" fill="currentColor" viewBox="0 0 20 20">
        <path d="M7 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 2zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 14zm6-8a2 2 0 1 0-.001-4.001A2 2 0 0 0 13 6zm0 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 14z"/>
      </svg>
    </div>

    <!-- Link Text -->
    <div class="min-w-0 relative flex-1">
      <!-- Read-only mode: normal link -->
      <a
        v-if="!canEdit && isClickable"
        :href="effectiveUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="hover:font-semibold transition-all no-underline block truncate"
        :class="isActiveSublinkMode ? 'text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300' : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100'"
        :title="link.title || t('collection.untitled')"
      >
        <span v-if="titleMatchesQuery" v-html="highlightedTitle"></span>
        <span v-else>{{ link.title || t('collection.untitled') }}</span>
      </a>
      
      <!-- Read-only mode: no link (sub_url is empty) -->
      <span
        v-else-if="!canEdit && !isClickable"
        class="block truncate cursor-default"
        :class="isActiveSublinkMode ? 'text-amber-600/60 dark:text-amber-400/60' : 'text-gray-400 dark:text-slate-500'"
        :title="link.title || t('collection.untitled')"
      >
        <span v-if="titleMatchesQuery" v-html="highlightedTitle"></span>
        <span v-else>{{ link.title || t('collection.untitled') }}</span>
      </span>
      
      <!-- Edit mode: click to open, long press to edit -->
      <a
        v-else-if="canEdit && isClickable"
        :href="effectiveUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="hover:font-semibold transition-all no-underline select-none block truncate"
        :class="isActiveSublinkMode ? 'text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300' : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100'"
        :title="link.title || t('collection.untitled')"
        @click="handleClick"
        @mousedown="handleMouseDown"
        @mouseup="handleMouseUp"
        @mouseleave="handleMouseLeave"
        @touchstart="handleTouchStart"
        @touchend="handleTouchEnd"
        @touchmove="handleTouchMove"
      >
        <span v-if="titleMatchesQuery" v-html="highlightedTitle"></span>
        <span v-else>{{ link.title || t('collection.untitled') }}</span>
      </a>
      
      <!-- Edit mode: no link (sub_url is empty), but still allow long press to edit -->
      <span
        v-else
        class="block truncate select-none"
        :class="isActiveSublinkMode ? 'text-amber-600/60 dark:text-amber-400/60 cursor-default' : 'text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100 cursor-pointer'"
        :title="link.title || t('collection.untitled')"
        @mousedown="handleMouseDown"
        @mouseup="handleMouseUp"
        @mouseleave="handleMouseLeave"
        @touchstart="handleTouchStart"
        @touchend="handleTouchEnd"
        @touchmove="handleTouchMove"
      >
        <span v-if="titleMatchesQuery" v-html="highlightedTitle"></span>
        <span v-else>{{ link.title || t('collection.untitled') }}</span>
      </span>
      
      <!-- Sub Links Star Icon with Dropdown -->
      <div 
        v-if="hasSubLinks" 
        ref="subLinksContainer"
        class="absolute -top-1 -right-3 inline-block"
        @mouseenter="handleMouseEnter"
        @mouseleave="showSubLinksDropdown = false"
      >
        <span 
          class="sub-links-trigger cursor-pointer transition-colors text-xs"
          :class="subLinksMatchQuery ? 'text-red-500 hover:text-red-600' : 'text-amber-500 hover:text-amber-600'"
        >
          ✦
        </span>
        
        <!-- Sub Links Dropdown -->
        <div 
          v-show="showSubLinksDropdown"
          ref="dropdownRef"
          class="sub-links-dropdown absolute top-0 pt-5 z-50"
          :class="dropdownOnLeft ? 'right-0' : 'left-0'"
        >
          <div class="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg dark:shadow-xl dark:shadow-black/30 py-1 min-w-[180px] max-w-[300px]">
            <template v-for="(subLink, index) in link.sub_links" :key="index">
              <a
                v-if="subLink.sub_url?.trim()"
                :href="subLink.sub_url.trim()"
                target="_blank"
                rel="noopener noreferrer"
                class="block px-3 py-2 text-sm text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-violet-400 transition-colors truncate"
                :title="subLink.sub_title"
              >
                {{ subLink.sub_title || t('collection.unnamedSubLink') }}
              </a>
              <span
                v-else
                role="link"
                aria-disabled="true"
                class="block px-3 py-2 text-sm text-gray-500 dark:text-slate-400 cursor-default truncate"
                :title="subLink.sub_title"
              >
                {{ subLink.sub_title || t('collection.unnamedSubLink') }}
              </span>
            </template>
          </div>
        </div>
      </div>
    </div>
    <button v-if="canEdit" type="button" class="ml-3 flex size-7 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-violet-50 hover:text-violet-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500 dark:hover:bg-slate-700 dark:hover:text-violet-300" :aria-label="`${t('modal.editLink')} ${link.title || ''}`" :title="t('modal.editLink')" @click.stop="emit('edit')"><PencilSquareIcon class="size-3.5" /></button>
  </div>
</template>

<script setup>
import { PencilSquareIcon } from '@heroicons/vue/24/outline'
import { ref, computed, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'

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

// Sub links dropdown state
const showSubLinksDropdown = ref(false)
const dropdownOnLeft = ref(false)
const subLinksContainer = ref(null)
const dropdownRef = ref(null)

// Check if link has sub_links
const hasSubLinks = computed(() => {
  return props.link.sub_links && props.link.sub_links.length > 0
})

// Check if link is in active sublink mode
const isActiveSublinkMode = computed(() => {
  return !!props.activeSublink
})

// Get the URL to use (original or sublink URL if activeSublink is set)
const effectiveUrl = computed(() => {
  if (!props.activeSublink) return props.link.url
  // Find the first sublink with matching title
  const matchingSublink = props.link.sub_links?.find(
    subLink => subLink.sub_title?.trim() === props.activeSublink
  )
  // Return sublink URL if exists, otherwise null (no navigation)
  return matchingSublink?.sub_url || null
})

// Check if the link should be clickable
const isClickable = computed(() => {
  return !!effectiveUrl.value
})

// Highlight matching text in title
const highlightedTitle = computed(() => {
  const title = props.link.title || 'Untitled'
  if (!props.searchQuery) return title
  
  const query = props.searchQuery.toLowerCase()
  const lowerTitle = title.toLowerCase()
  const index = lowerTitle.indexOf(query)
  
  if (index === -1) return title
  
  // Return highlighted HTML
  const before = title.slice(0, index)
  const match = title.slice(index, index + props.searchQuery.length)
  const after = title.slice(index + props.searchQuery.length)
  
  return `${before}<span class="text-red-500 font-semibold">${match}</span>${after}`
})

// Check if title matches search query (for determining if we should use v-html)
const titleMatchesQuery = computed(() => {
  if (!props.searchQuery) return false
  const title2 = props.link.title || t('collection.untitled')
  return title2.toLowerCase().includes(props.searchQuery.toLowerCase())
})

// Check if sub_links match search query (for highlighting the star icon)
const subLinksMatchQuery = computed(() => {
  if (!props.searchQuery) return false
  const query = props.searchQuery.toLowerCase()
  return props.link.sub_links?.some(subLink => 
    subLink.sub_title?.toLowerCase().includes(query)
  ) || false
})

// Handle mouse enter - check position and show dropdown
const handleMouseEnter = () => {
  showSubLinksDropdown.value = true
  
  // Check if dropdown would overflow right side of screen
  nextTick(() => {
    if (subLinksContainer.value && dropdownRef.value) {
      const containerRect = subLinksContainer.value.getBoundingClientRect()
      const dropdownWidth = 180 // min-w-[180px]
      const rightSpace = window.innerWidth - containerRect.right
      
      // If right space is less than dropdown width, show on left
      dropdownOnLeft.value = rightSpace < dropdownWidth
    }
  })
}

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
