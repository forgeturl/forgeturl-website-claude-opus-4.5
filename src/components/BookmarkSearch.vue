<template>
  <div class="bookmark-search">
    <MagnifyingGlassIcon class="size-5 shrink-0" />
    <input ref="field" v-model="query" type="text" autocomplete="off"
      :placeholder="shortPlaceholder && narrow ? shortPlaceholder : placeholder" :aria-label="placeholder" @keydown.esc.stop="clear">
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
function shortcut(event) {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.isComposing || event.defaultPrevented) return
  if (event.target.closest('input, textarea, select, [contenteditable]') || document.querySelector('[role="dialog"], [role="alertdialog"]')) return
  event.preventDefault()
  focus()
}
defineExpose({ focus })
onMounted(() => document.addEventListener('keydown', shortcut))
onUnmounted(() => document.removeEventListener('keydown', shortcut))
</script>

<style scoped>
.bookmark-search {
  display: flex; align-items: center; gap: 10px; min-width: 0; min-height: 42px; padding: 0 12px;
  color: var(--muted); background: var(--panel); border: 1px solid var(--line); border-radius: 11px;
  box-shadow: 0 1px 2px #14383008; transition: box-shadow .15s, border-color .15s;
}
.bookmark-search:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 15%, transparent); }
input { flex: 1; width: 0; min-width: 0; background: transparent; color: var(--ink); font-size: 14px; outline: none; }
input::placeholder { color: var(--muted); }
kbd { font-size: 12px; border: 1px solid var(--line); width: 22px; line-height: 21px; text-align: center; border-radius: 5px; }
button { margin: 0 -7px; }
@media (max-width: 639px), (pointer: coarse) { kbd { display: none; } input { font-size: 16px; } }
</style>
