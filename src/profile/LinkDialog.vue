<template>
  <Dialog :open="true" class="relative z-50" @close="$emit('close')">
    <div class="fixed inset-0 bg-slate-950/35 backdrop-blur-[2px]" aria-hidden="true" />
    <div class="fixed inset-0 flex items-end sm:items-center justify-center">
      <DialogPanel class="picker">
        <header>
          <button v-if="selected && !editing" class="icon-control" :aria-label="t('back')" @click="choose(null)"><ChevronLeftIcon /></button>
          <DialogTitle>{{ t(editing ? 'editLink' : 'add') }}</DialogTitle>
          <button type="button" class="icon-control ml-auto" :aria-label="t('cancel')" @click="$emit('close')"><XMarkIcon /></button>
        </header>
        <template v-if="!selected">
          <div class="search"><MagnifyingGlassIcon /><input v-model="query" :placeholder="t('search')" :aria-label="t('search')" /></div>
          <div class="results">
            <section v-for="[key, list] of groups" :key="key">
              <h3 v-if="!query">{{ t(key) }}</h3>
              <div class="platforms">
                <button v-for="p in list" :key="p.id" type="button" :data-platform="p.id" @click="choose(p)">
                  <PlatformIcon :id="p.id" />{{ title(p) }}
                </button>
              </div>
            </section>
            <div v-if="!groups.length">
              <p class="text-sm my-4">{{ t('none') }}</p>
              <button class="btn btn-primary" @click="choose(platforms.website)">{{ title(platforms.website) }}</button>
            </div>
          </div>
        </template>
        <form v-else @submit.prevent="save">
          <div class="picked"><PlatformIcon :id="selected.id" />{{ title(selected) }}</div>
          <label>{{ inputLabel }}
            <input ref="input" v-model.trim="value" maxlength="1024" :placeholder="placeholder" autofocus
              autocomplete="off" spellcheck="false" autocapitalize="none" @paste="pasteShare" @input="error = ''">
          </label>
          <p v-if="error" role="alert">{{ error }}</p>
          <p v-else-if="selected.prefix && normalized" class="destination">{{ normalized }}</p>
          <label>{{ t('label') }} <span>· {{ t('optional') }}</span>
            <input v-model.trim="label" maxlength="36" :placeholder="title(selected)">
          </label>
          <footer>
            <button v-if="editing" type="button" class="text-red-500 mr-auto" @click="$emit('remove')">{{ t('remove') }}</button>
            <button type="button" class="btn" @click="$emit('close')">{{ t('cancel') }}</button>
            <button type="submit" class="btn btn-primary">{{ t('done') }}</button>
          </footer>
        </form>
      </DialogPanel>
    </div>
  </Dialog>
</template>

<script setup>
import { ref, computed, nextTick } from 'vue'
import { Dialog, DialogTitle, DialogPanel } from '@headlessui/vue'
import { MagnifyingGlassIcon, XMarkIcon, ChevronLeftIcon } from '@heroicons/vue/24/outline'
import PlatformIcon from './PlatformIcon.vue'
import { platforms, normalizeLink } from './platforms'
import { useProfileText } from './text'

const props = defineProps({ links: Array, index: Number })
const emit = defineEmits(['save', 'close', 'remove'])
const { t, title, cn } = useProfileText()
const editing = props.links[props.index]
const selected = ref(editing ? platforms[editing.platform] : null)
const query = ref('')
const value = ref(editing?.value || '')
const label = ref(editing?.label || '')
const error = ref('')
const input = ref(null)
const popular = ['wechat', 'xiaohongshu', 'douyin', 'bilibili', 'x', 'instagram', 'youtube', 'github', 'linkedin', 'telegram', 'website', 'email']
const china = ['wechat', 'xiaohongshu', 'douyin', 'bilibili', 'weibo', 'zhihu', 'wechatmp', 'qq', 'kuaishou', 'douban', 'netease', 'juejin', 'csdn', 'gitee', 'jike', 'sspai']
const groups = computed(() => {
  const choices = Object.values(platforms)
  const aliases = { 'b站': 'bilibili', '推特': 'twitter', '油管': 'youtube', '小红薯': 'xiaohongshu', 'ins': 'instagram', '微信号': 'wechat', '脸书': 'facebook' }
  const keyword = query.value.trim().toLowerCase()
  const term = Object.hasOwn(aliases, keyword) ? aliases[keyword] : keyword
  if (term) {
    const result = choices.filter(p => [p.zh, p.en, p.id, ...p.domains].some(s => s.toLowerCase().includes(term)))
    return result.length ? [['search', result]] : []
  }
  const more = choices.filter(p => !popular.includes(p.id))
  const sections = [['china', more.filter(p => china.includes(p.id))], ['global', more.filter(p => !china.includes(p.id))]]
  return [['popular', popular.map(id => platforms[id])], ...cn.value ? sections : sections.reverse()]
})
const normalized = computed(() => normalizeLink(selected.value.id, value.value))
const inputLabel = computed(() => {
  const p = selected.value
  if (p.type === 'email') return t('email')
  if (p.type === 'copy') return title(p) + ' ' + t('account')
  return t(p.prefix ? 'urlOrName' : 'url')
})
const placeholder = computed(() => {
  const p = selected.value
  if (p.type === 'copy') return p.id === 'qq' ? '12345678' : 'WeChat ID'
  if (p.type === 'email') return 'you@example.com'
  if (p.type === 'site') return 'https://example.com'
  return p.prefix ? 'https://' + p.prefix + 'username' : t('fullUrl')
})
async function choose(service) {
  selected.value = service
  value.value = label.value = error.value = ''
  await nextTick()
  input.value?.focus()
}
function pasteShare(event) {
  // Chinese apps often copy a caption and share code around the actual URL.
  if (selected.value.type !== 'url') return
  const text = event.clipboardData?.getData('text') || ''
  const urls = text.match(/https?:\/\/[^\s，。、；！【】「」<>“”]+/gi) || []
  if (urls.length !== 1 || !normalizeLink(selected.value.id, urls[0])) return
  event.preventDefault()
  error.value = ''
  value.value = urls[0]
}
function save() {
  const platform = selected.value.id
  if (!normalized.value) { error.value = t('linkError'); return }
  if (props.links.some((l, i) => i !== props.index && l.platform === platform && l.value === normalized.value)) {
    error.value = t('duplicate')
    return
  }
  emit('save', { platform, value: normalized.value, label: label.value })
}
</script>

<style scoped>
.picker { display: flex; flex-direction: column; width: min(100%, 554px); max-height: min(80dvh, 710px); background: var(--panel); border-radius: 21px; padding: 20px 24px; font-size: 14px; }
header, footer, .picked, .search { display: flex; gap: 10px; align-items: center; }
header { margin-bottom: 18px; font-weight: 650; font-size: 18px; }
.search { padding: 0 12px; background: var(--surface); border-radius: 10px; border: 1px solid var(--line); }
.search:focus-within, label input:focus { border-color: var(--accent); }
.search svg { width: 19px; color: var(--muted); flex-shrink: 0; }
input { min-width: 0; width: 100%; display: block; padding: 11px 0; background: transparent; outline: none; font-weight: 400; }
.results, form { overflow: auto; margin: 0 -8px; padding: 0 8px 4px; overscroll-behavior: contain; }
h3 { color: var(--muted); font-size: 13px; font-weight: 550; margin: 20px 0 10px; }
.platforms { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 8px; }
.platforms button, .picked { display: flex; gap: 9px; align-items: center; padding: 11px; border-radius: 11px; font-weight: 550; text-align: left; }
.platforms button { background: var(--surface); font-size: 13px; overflow-wrap: anywhere; }
.platforms button:hover { color: var(--accent); background: var(--tint); }
.picked { font-size: 16px; background: var(--surface); }
label { display: block; margin-top: 18px; font-weight: 550; }
label span, .destination { font-size: 12px; color: var(--muted); font-weight: 400; }
label input { border: 1px solid var(--line); border-radius: 10px; padding-inline: 12px; margin-top: 7px; }
p { margin-top: 8px; overflow-wrap: anywhere; }
p[role=alert] { color: #dc4444; }
footer { justify-content: flex-end; margin-top: 22px; }
@media(max-width:639px) {
  .picker { border-radius: 20px 20px 0 0; padding: 16px 17px max(16px,env(safe-area-inset-bottom)); max-height: 90dvh; }
  .platforms { grid-template-columns: 1fr 1fr; }
  input { font-size: 16px; }
}
</style>
