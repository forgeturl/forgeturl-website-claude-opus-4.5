<template>
  <article class="personal" :style="{ '--tone': themes[profile.theme] }" :class="{ preview }">
    <div class="portrait">
      <svg viewBox="0 0 330 120" aria-hidden="true" class="flourish" fill="none">
        <path d="M4 78c29 15 69 14 74-4 6-23-23-21-17-3 13 38 88-42 143-32 53 9 62 54 109 14"
          stroke="currentColor" opacity=".38" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="3 6" />
        <g transform="translate(39 20) rotate(-13 18 18)">
          <rect width="36" height="30" rx="11" fill="currentColor"/><path d="m11 28-1 8 10-8" fill="currentColor"/>
          <path d="M10 13h16m-16 6h9" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
        </g>
        <g transform="translate(265 12) rotate(9 20 20)">
          <path d="M1 20 42 2 30 40 19 28 12 33 11 24Z" fill="currentColor"/>
          <path d="M11 24 35 9 17 27 12 33Z" fill="white" opacity=".86"/>
        </g>
        <path d="M95 17q2 8 9 9-8 1-9 9-2-8-9-9 7-1 9-9m151 56q3 11 12 12-10 1-12 12-2-11-12-12 10-1 12-12" fill="#ffb43c"/>
        <circle cx="97" cy="96" r="3.5" fill="currentColor" opacity=".7"/>
        <circle cx="240" cy="26" r="3.5" fill="#fd8395"/>
      </svg>
      <span class="photo">
        <img v-if="profile.avatar" :src="profile.avatar" alt="">
        <span v-else>{{ Array.from(profile.name || profile.handle || '@')[0].toUpperCase() }}</span>
      </span>
    </div>
    <h1>{{ profile.name || t('nameHint') }}</h1>
    <p class="handle">@{{ profile.handle || 'username' }}</p>
    <p v-if="profile.bio" class="bio">{{ profile.bio }}</p>
    <div class="contacts">
      <component v-for="(item, i) in contacts" :key="item.platform + item.value" :is="item.copy ? 'button' : 'a'"
        class="contact" :style="{ '--i': Math.min(6, i) }" :href="item.href"
        :target="item.external ? '_blank' : undefined" :rel="item.external ? 'ugc noopener noreferrer nofollow' : undefined"
        @click="item.copy && copy(item.value)">
        <PlatformIcon :id="item.platform" />
        <span class="caption">
          <strong>{{ item.label || title(item.service) }}</strong>
          <small>{{ item.caption }}</small>
        </span>
        <span v-if="item.copy" class="copy-hint" aria-live="polite">
          <template v-if="copied === item.value"><CheckIcon />{{ t('copied') }}</template>
          <template v-else><Square2StackIcon />{{ t('copy') }}</template>
        </span>
        <ArrowUpRightIcon v-else class="external" aria-hidden="true" />
      </component>
      <p v-if="manual" class="select-text text-sm break-all" role="status">{{ t('manual') }} · {{ manual }}</p>
      <slot v-if="preview && !contacts.length" />
    </div>
  </article>
</template>

<script setup>
import { computed, ref, onUnmounted } from 'vue'
import { ArrowUpRightIcon, CheckIcon, Square2StackIcon } from '@heroicons/vue/24/outline'
import PlatformIcon from './PlatformIcon.vue'
import { platforms, themes, normalizeLink, linkCaption } from './platforms'
import { useProfileText } from './text'

const props = defineProps({ profile: { type: Object, required: true }, preview: Boolean })
const { t, title } = useProfileText()
const contacts = computed(() => props.profile.links.flatMap(link => {
  const value = normalizeLink(link.platform, link.value)
  if (!value) return []
  const service = platforms[link.platform]
  const copy = service.type === 'copy'
  const external = !copy && service.type !== 'email'
  const href = copy ? undefined : external ? value : 'mailto:' + value
  return [{ ...link, value, service, copy, href, external, caption: linkCaption(link) }]
}))
const copied = ref('')
const manual = ref('')
let timer
async function copy(value) {
  manual.value = copied.value = ''
  try {
    await navigator.clipboard.writeText(value)
    copied.value = value
    clearTimeout(timer)
    timer = setTimeout(() => { copied.value = '' }, 1900)
  } catch { manual.value = value }
}
onUnmounted(() => clearTimeout(timer))
</script>

<style scoped>
.personal { color: var(--ink); width: min(100% - 36px, 504px); text-align: center; margin: 0 auto; overflow-wrap: anywhere; }
.portrait { position: relative; display: grid; place-items: center; height: 132px; }
.flourish { position: absolute; width: min(100%, 360px); color: var(--tone); }
.photo { z-index: 1; background: linear-gradient(150deg, color-mix(in srgb, var(--tone), white 20%),var(--tone) 68%,color-mix(in srgb, var(--tone), black 14%)); width: 106px; aspect-ratio: 1; border: 5px solid var(--panel); color: white; box-shadow: 0 7px 26px color-mix(in srgb,var(--tone) 18%, transparent); border-radius: 50%; display: grid; place-items: center; font-size: 42px; font-weight: 650; overflow: hidden; }
.photo img { width: 100%; height: 100%; object-fit: cover; }
h1 { font-size: 30px; line-height: 1.28; letter-spacing: -.035em; font-weight: 720; margin: 9px 0 3px; }
.handle { font-size: 15px; color: color-mix(in srgb,var(--tone) 67%, var(--ink)); font-weight: 550; }
.bio { margin: 12px auto 0; color: color-mix(in srgb, var(--ink) 35%,var(--muted)); line-height: 1.7; font-size: 15px; max-width: 420px; white-space: pre-line; }
.contacts { display: grid; gap: 12px; margin-top: 29px; }
.contact { background: var(--panel); display: flex; align-items: center; gap: 15px; border-radius: 18px; padding: 14px 20px 14px 16px; border: 1px solid color-mix(in srgb,var(--line) 78%,transparent); box-shadow: 0 3px 5px #253a6703,0 5px 16px #1f336507; font-size: 20px; text-align: left; min-width: 0; }
.caption { min-width: 0; flex: 1; }
strong { display: block; font-size: 16px; line-height: 1.45; letter-spacing: -.015em; font-weight: 620; }
small { display: block; color: var(--muted); font-size: 13px; margin-top: 1px; text-overflow: ellipsis; overflow: hidden; white-space: nowrap; }
.external, .copy-hint svg { width: 19px; color: var(--muted); }
.copy-hint { font-size: 13px; display: flex; gap: 4px; align-items: center; color: var(--muted); }
.copy-hint svg { width: 16px; }
.preview { padding-block: 20px 26px; }
.preview .portrait { height: 102px; }
.preview .flourish { max-width: 273px; }
.preview .photo { width: 82px; font-size: 32px; border-width: 4px; }
.preview h1 { font-size: 23px; }
.preview .bio, .preview .handle { font-size: 13px; }
.preview .contacts { margin-top: 20px; gap: 9px; }
.preview .contact { font-size: 16px; padding: 10px 12px; border-radius: 13px; gap: 11px; }
.preview strong { font-size: 14px; }
.preview small { font-size: 12px; }
@media (max-width: 600px) {
  .portrait { height: 114px; }
  .photo { width: 94px; font-size: 36px; }
  h1 { font-size: 26px; }
  .flourish { max-width: 315px; }
  .contact { font-size: 18px; padding: 13px 16px 13px 14px; gap: 13px; border-radius: 16px; }
  .contacts { margin-top: 24px; gap: 10px; }
  .bio { font-size: 14px; }
}
@media (prefers-reduced-motion: no-preference) {
  .contact { transition: transform .2s, border-color .2s, box-shadow .2s; }
  .contact:hover { transform: translateY(-2px); border-color: color-mix(in srgb, var(--tone),var(--panel) 60%); box-shadow: 0 6px 18px #172c5811; }
  .contact:active { transform: scale(.987); }
  .contact:hover .external { transform: translate(1px,-1px); color: var(--tone); }
  .personal:not(.preview) .contact { animation: appear .32s calc(35ms * var(--i)) backwards cubic-bezier(.22,.8,.3,1); }
  .personal:not(.preview) .flourish { animation: bloom .54s cubic-bezier(.2,.9,.3,1.18); }
  @keyframes appear { from { opacity: 0; transform: translateY(12px); } }
  @keyframes bloom { from { opacity: 0; transform: scale(.76); } }
}
</style>
