<template>
  <button type="button" class="share-trigger" @click="open = true"><ShareIcon />{{ t('share') }}</button>
  <Dialog :open="open" class="relative z-50" @close="open = false">
    <div class="fixed inset-0 bg-slate-950/35 backdrop-blur-[2px]" aria-hidden="true" />
    <div class="fixed inset-0 grid place-items-center p-5">
      <DialogPanel class="share-sheet">
        <button class="icon-control absolute right-3 top-3" :aria-label="t('cancel')" @click="open = false"><XMarkIcon /></button>
        <DialogTitle class="text-lg font-semibold">{{ t('sharePage') }}</DialogTitle>
        <img v-if="qr" :src="qr" :alt="url" width="182" height="182">
        <a class="block text-sm break-all my-4" :href="url" target="_blank" rel="noopener">{{ url }}</a>
        <button type="button" class="btn btn-primary w-full" aria-live="polite" @click="copy">{{ status || t('copyUrl') }}</button>
      </DialogPanel>
    </div>
  </Dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/vue'
import { ShareIcon, XMarkIcon } from '@heroicons/vue/24/outline'
import { profileUrl } from './api'
import { useProfileText } from './text'

const props = defineProps({ handle: { type: String, required: true } })
const { t } = useProfileText()
const open = ref(false)
const qr = ref('')
const status = ref('')
const url = computed(() => profileUrl(props.handle))
watch([open, url], async ([visible, address], _, onCleanup) => {
  status.value = qr.value = ''
  if (!visible) return
  let stale = false
  onCleanup(() => { stale = true })
  try {
    const { default: QRCode } = await import('qrcode')
    const image = await QRCode.toDataURL(address, { margin: 3, width: 364, color: { dark: '#151d39' } })
    if (!stale) qr.value = image
  } catch { /* the address and copy action still work offline */ }
})
async function copy() {
  try { await navigator.clipboard.writeText(url.value); status.value = t('copied') }
  catch { status.value = t('manual') }
}
</script>

<style scoped>
.share-trigger { display: inline-flex; align-items: center; gap: 7px; padding: 8px 14px; border: 1px solid var(--line); background: var(--panel); font-size: 14px; font-weight: 550; border-radius: 100px; box-shadow: var(--shadow); }
.share-trigger:hover { color: var(--accent); border-color: currentColor; }
.share-trigger svg { width: 16px; }
.share-sheet { background: var(--panel); border-radius: 22px; width: min(100%, 345px); text-align: center; padding: 24px; position: relative; max-height: 90dvh; overflow: auto; }
.share-sheet img { margin: 18px auto; border-radius: 12px; }
</style>
