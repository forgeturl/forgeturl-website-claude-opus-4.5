<template>
  <span class="site-mark" :class="{ 'has-remote': remoteReady }" aria-hidden="true">
    <img v-if="bundled?.type === 'public'" :src="'/sites/' + bundled.icon + '.svg'" alt="" loading="lazy" width="18" height="18" class="public-icon">
    <span v-else-if="bundled?.type === 'brand' && brandGlyphs[bundled.icon]" class="brand-badge" :style="{ backgroundColor: bundled.color }">
      <span class="brand-glyph" :style="{ maskImage: 'url(' + JSON.stringify(brandGlyphs[bundled.icon]) + ')' }"></span>
    </span>
    <template v-else>
      <span v-if="!remoteReady" class="monogram" :class="'tone-' + tone" :data-initial="initial"></span>
      <img
        v-if="remoteSrc"
        :key="remoteSrc"
        :src="remoteSrc"
        alt=""
        loading="lazy"
        decoding="async"
        referrerpolicy="no-referrer"
        width="18"
        height="18"
        class="remote-icon"
        :class="{ ready: remoteReady }"
        @load="handleRemoteLoad"
        @error="handleRemoteError"
      >
    </template>
  </span>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { API_BASE_URL } from '@/utils/config'
import {
  getCachedFavicon,
  isFaviconFailed,
  lookupBundledSite,
  markFaviconFailed,
  monogramInitial,
  monogramTone,
  parseBookmarkUrl,
  rememberFavicon,
  remoteFaviconCandidates,
} from '@/utils/siteIcon'

const props = defineProps({ url: String, title: String })

const parsed = computed(() => parseBookmarkUrl(props.url))
const bundled = computed(() => (parsed.value ? lookupBundledSite(parsed.value.host) : null))
const initial = computed(() => monogramInitial(props.title, parsed.value?.host || ''))
const tone = computed(() => monogramTone(parsed.value?.host || props.title || ''))

const queue = ref([])
const candidateIndex = ref(0)
const remoteReady = ref(false)
const remoteSrc = computed(() => queue.value[candidateIndex.value] || '')

watch(() => props.url, () => {
  candidateIndex.value = 0
  if (bundled.value || typeof window === 'undefined' || !parsed.value) {
    queue.value = []
    remoteReady.value = false
    return
  }
  const cacheKey = parsed.value.origin
  const cached = getCachedFavicon(cacheKey)
  const list = remoteFaviconCandidates(props.url, API_BASE_URL)
  const ordered = cached && !isFaviconFailed(cached)
    ? [cached, ...list.filter((src) => src !== cached)]
    : list
  queue.value = ordered.filter((src) => !isFaviconFailed(src))
  remoteReady.value = Boolean(cached && queue.value[0] === cached)
}, { immediate: true })

function handleRemoteLoad(event) {
  const img = event?.target
  if (!img || img.naturalWidth === 0 || img.naturalHeight === 0) {
    handleRemoteError()
    return
  }
  if (parsed.value && remoteSrc.value) {
    rememberFavicon(parsed.value.origin, remoteSrc.value)
  }
  remoteReady.value = true
}

function handleRemoteError() {
  const failed = remoteSrc.value
  const origin = parsed.value?.origin || ''
  remoteReady.value = false
  if (failed) markFaviconFailed(failed, origin)
  let next = candidateIndex.value + 1
  while (next < queue.value.length && isFaviconFailed(queue.value[next])) {
    next += 1
  }
  candidateIndex.value = next
}
</script>

<script>
import bilibili from 'simple-icons/icons/bilibili.svg?inline'
import zhihu from 'simple-icons/icons/zhihu.svg?inline'
import juejin from 'simple-icons/icons/juejin.svg?inline'
import xiaohongshu from 'simple-icons/icons/xiaohongshu.svg?inline'
import wechat from 'simple-icons/icons/wechat.svg?inline'
import sinaweibo from 'simple-icons/icons/sinaweibo.svg?inline'
import douban from 'simple-icons/icons/douban.svg?inline'
import csdn from 'simple-icons/icons/csdn.svg?inline'
import gitee from 'simple-icons/icons/gitee.svg?inline'
import neteasecloudmusic from 'simple-icons/icons/neteasecloudmusic.svg?inline'
import qq from 'simple-icons/icons/qq.svg?inline'
import kuaishou from 'simple-icons/icons/kuaishou.svg?inline'
import tiktok from 'simple-icons/icons/tiktok.svg?inline'
import taobao from 'simple-icons/icons/taobao.svg?inline'
import alibabacloud from 'simple-icons/icons/alibabacloud.svg?inline'
import baidu from 'simple-icons/icons/baidu.svg?inline'
import x from 'simple-icons/icons/x.svg?inline'
import discord from 'simple-icons/icons/discord.svg?inline'
import telegram from 'simple-icons/icons/telegram.svg?inline'
import whatsapp from 'simple-icons/icons/whatsapp.svg?inline'
import instagram from 'simple-icons/icons/instagram.svg?inline'
import facebook from 'simple-icons/icons/facebook.svg?inline'
import threads from 'simple-icons/icons/threads.svg?inline'
import twitch from 'simple-icons/icons/twitch.svg?inline'
import behance from 'simple-icons/icons/behance.svg?inline'
import pinterest from 'simple-icons/icons/pinterest.svg?inline'
import substack from 'simple-icons/icons/substack.svg?inline'
import line from 'simple-icons/icons/line.svg?inline'
import patreon from 'simple-icons/icons/patreon.svg?inline'
import bluesky from 'simple-icons/icons/bluesky.svg?inline'
import gitlab from 'simple-icons/icons/gitlab.svg?inline'
import bitbucket from 'simple-icons/icons/bitbucket.svg?inline'
import claude from 'simple-icons/icons/claude.svg?inline'
import anthropic from 'simple-icons/icons/anthropic.svg?inline'
import huggingface from 'simple-icons/icons/huggingface.svg?inline'
import googlegemini from 'simple-icons/icons/googlegemini.svg?inline'
import perplexity from 'simple-icons/icons/perplexity.svg?inline'
import docker from 'simple-icons/icons/docker.svg?inline'
import kubernetes from 'simple-icons/icons/kubernetes.svg?inline'
import npm from 'simple-icons/icons/npm.svg?inline'
import pypi from 'simple-icons/icons/pypi.svg?inline'
import mdnwebdocs from 'simple-icons/icons/mdnwebdocs.svg?inline'
import wikipedia from 'simple-icons/icons/wikipedia.svg?inline'
import leetcode from 'simple-icons/icons/leetcode.svg?inline'
import netlify from 'simple-icons/icons/netlify.svg?inline'
import supabase from 'simple-icons/icons/supabase.svg?inline'
import firebase from 'simple-icons/icons/firebase.svg?inline'
import stripe from 'simple-icons/icons/stripe.svg?inline'
import apple from 'simple-icons/icons/apple.svg?inline'
import steam from 'simple-icons/icons/steam.svg?inline'
import jira from 'simple-icons/icons/jira.svg?inline'
import trello from 'simple-icons/icons/trello.svg?inline'
import asana from 'simple-icons/icons/asana.svg?inline'
import miro from 'simple-icons/icons/miro.svg?inline'
import airtable from 'simple-icons/icons/airtable.svg?inline'
import raycast from 'simple-icons/icons/raycast.svg?inline'
import obsidian from 'simple-icons/icons/obsidian.svg?inline'
import googlechrome from 'simple-icons/icons/googlechrome.svg?inline'
import google from 'simple-icons/icons/google.svg?inline'

const brandGlyphs = {
  bilibili, zhihu, juejin, xiaohongshu, wechat, sinaweibo, douban, csdn, gitee,
  neteasecloudmusic, qq, kuaishou, tiktok, taobao, alibabacloud, baidu,
  x, discord, telegram, whatsapp, instagram, facebook, threads, twitch, behance,
  pinterest, substack, line, patreon, bluesky, gitlab, bitbucket,
  claude, anthropic, huggingface, googlegemini, perplexity,
  docker, kubernetes, npm, pypi, mdnwebdocs, wikipedia, leetcode,
  netlify, supabase, firebase, stripe, apple, steam, jira, trello, asana, miro,
  airtable, raycast, obsidian, googlechrome, google,
}
</script>

<style scoped>
.site-mark {
  position: relative;
  width: 22px;
  height: 22px;
  display: inline-grid;
  place-items: center;
  flex: none;
  border-radius: 6px;
  transition: transform .16s var(--ease-out), border-color .16s var(--ease-out);
}
.site-mark img {
  grid-area: 1 / 1;
  width: 18px;
  height: 18px;
  object-fit: contain;
  border-radius: 3px;
}
.remote-icon {
  opacity: 0;
  transition: opacity .16s var(--ease-out);
}
.remote-icon.ready {
  opacity: 1;
}
:global(.dark) .site-mark:has(.public-icon),
:global(.dark) .site-mark.has-remote {
  background: #fafafa;
}
:global(.dark) .site-mark img {
  width: 16px;
  height: 16px;
}

.brand-badge {
  width: 100%;
  height: 100%;
  border-radius: inherit;
  display: inline-grid;
  place-items: center;
  color: #ffffff;
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.06);
}
:global(.dark) .brand-badge {
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.14);
}
.brand-glyph {
  width: 64%;
  height: 64%;
  background: currentColor;
  mask: center / contain no-repeat;
  -webkit-mask: center / contain no-repeat;
}

.monogram {
  grid-area: 1 / 1;
  --mono-color: #3676fc;
  width: 100%;
  height: 100%;
  display: inline-grid;
  place-items: center;
  border-radius: inherit;
  font-size: 11px;
  font-weight: 650;
  line-height: 1;
  color: var(--mono-color);
  background: color-mix(in srgb, var(--mono-color) 12%, var(--panel));
  border: 1px solid color-mix(in srgb, var(--mono-color) 24%, var(--line));
}
.monogram::before {
  content: attr(data-initial);
}
:global(.dark) .monogram {
  background: color-mix(in srgb, var(--mono-color) 18%, var(--surface));
  border-color: color-mix(in srgb, var(--mono-color) 32%, var(--line));
}

.tone-blue { --mono-color: #2563eb; }
.tone-violet { --mono-color: #7c3aed; }
.tone-amber { --mono-color: #d97706; }
.tone-emerald { --mono-color: #059669; }
.tone-rose { --mono-color: #e11d48; }
.tone-cyan { --mono-color: #0891b2; }
.tone-indigo { --mono-color: #4f46e5; }
.tone-orange { --mono-color: #ea580c; }

:global(.dark) .tone-blue { --mono-color: #60a5fa; }
:global(.dark) .tone-violet { --mono-color: #a78bfa; }
:global(.dark) .tone-amber { --mono-color: #fbbf24; }
:global(.dark) .tone-emerald { --mono-color: #34d399; }
:global(.dark) .tone-rose { --mono-color: #fb7185; }
:global(.dark) .tone-cyan { --mono-color: #22d3ee; }
:global(.dark) .tone-indigo { --mono-color: #818cf8; }
:global(.dark) .tone-orange { --mono-color: #fb923c; }
</style>
