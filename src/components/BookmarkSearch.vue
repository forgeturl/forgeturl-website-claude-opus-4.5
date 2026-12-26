<template>
  <div class="bookmark-search">
    <MagnifyingGlassIcon class="size-5 shrink-0" />
    <input ref="field" v-model="query" type="text" autocomplete="off" enterkeyhint="search" aria-keyshortcuts="/ Control+k Meta+k"
      :placeholder="shortPlaceholder && narrow ? shortPlaceholder : placeholder" :aria-label="placeholder" @keydown="onSearchKey">
    <button v-if="query" type="button" class="icon-control" :aria-label="t('modal.clear')" @click="clear">
      <XMarkIcon />
    </button>
    <kbd v-else aria-hidden="true">/</kbd>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/vue/24/outline'

const { t } = useI18n()
const query = defineModel({ type: String, required: true })
defineProps({ placeholder: String, shortPlaceholder: String })
const field = ref(null)
const narrow = ref(false)
let observer
onMounted(() => {
  if (typeof ResizeObserver === 'undefined') return
  observer = new ResizeObserver(([entry]) => { narrow.value = entry.contentRect.width < 254 })
  observer.observe(field.value)
})
onUnmounted(() => observer?.disconnect())
function focus() { field.value?.focus() }
function clear() { query.value = ''; focus() }
// Only navigate visible, enabled results in this board. Empty sub-links render as spans.
function results() {
  const scope = field.value.closest('.board, .demo')
  if (!scope) return []
  return [...scope.querySelectorAll('a[data-bookmark]')].filter(link => link.getClientRects().length)
}
function onSearchKey(event) {
  if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (event.key === 'Escape') {
    event.stopPropagation()
    clear()
    return
  }
  if (!['ArrowUp', 'ArrowDown', 'Enter'].includes(event.key)) return
  if (event.key === 'Enter' && !query.value.trim()) return
  event.preventDefault()
  const links = results()
  if (event.key === 'Enter' && links.length === 1) {
    if (links[0].dataset.ambiguousSublinks === 'true') {
      const trigger = links[0].closest('.bookmark-row')?.querySelector('.sub-links-trigger')
      if (trigger) {
        trigger.click()
        trigger.focus()
        return
      }
    }
    links[0].click()
  }
  else links.at(event.key === 'ArrowUp' ? -1 : 0)?.focus()
}
function shortcut(event) {
  if (!(event.target instanceof Element) || event.isComposing || event.defaultPrevented || event.altKey || event.shiftKey) return
  const command = event.ctrlKey || event.metaKey
  const search = command ? event.key.toLowerCase() === 'k' : event.key === '/'
  const navigate = !command && ['ArrowDown', 'ArrowUp', 'Escape'].includes(event.key)
  if (!search && !navigate) return
  if (field.value.closest('[inert]') || document.querySelector('[role="dialog"], [role="alertdialog"]')) return
  if (search) {
    if (event.target.closest('input, textarea, select, [contenteditable]') && !(command && event.target === field.value)) return
    event.preventDefault()
    focus()
    field.value.select()
    return
  }
  if (!event.target.matches('a[data-bookmark]')) return
  const links = results()
  const current = links.indexOf(event.target)
  if (current < 0) return
  event.preventDefault()
  const next = current + (event.key === 'ArrowUp' ? -1 : 1)
  if (event.key === 'Escape' || !links[next]) focus()
  else links[next].focus()
}
defineExpose({ focus })
onMounted(() => document.addEventListener('keydown', shortcut))
onUnmounted(() => document.removeEventListener('keydown', shortcut))
</script>

<style scoped>
.bookmark-search {
  display: flex; align-items: center; gap: 10px; min-width: 0; min-height: 36px; padding: 0 12px;
  color: var(--muted); background: var(--panel); border: 1px solid var(--line); border-radius: 8px;
  box-shadow: var(--shadow); transition: box-shadow .16s var(--ease-out), border-color .16s var(--ease-out);
}
.bookmark-search:focus-within { border-color: var(--ink); box-shadow: 0 0 0 2px color-mix(in srgb, var(--ink) 10%, transparent); }
input { flex: 1; width: 0; min-width: 0; background: transparent; color: var(--ink); font-size: 14px; outline: none; }
input::placeholder { color: var(--muted); }
kbd { font-size: 11px; font-weight: 500; border: 1px solid var(--line); background: var(--surface); width: 22px; line-height: 20px; text-align: center; border-radius: 5px; transition: opacity .15s var(--ease-out); }
.bookmark-search:focus-within kbd { opacity: 0.45; }
button { margin: 0 -7px; }
@media (max-width: 639px), (pointer: coarse) { kbd { display: none; } input { font-size: 16px; } }
</style>
