<template>
  <span class="site-mark" aria-hidden="true">
    <img v-if="icon" :src="'/sites/' + icon + '.svg'" alt="" loading="lazy" width="18" height="18">
    <span v-else class="monogram" :data-initial="initial"></span>
  </span>
</template>

<script setup>
import { computed } from 'vue'

// Only use bundled icons. Never send private bookmark URLs to a favicon service.
const props = defineProps({ url: String, title: String })
const host = computed(() => {
  try { return new URL(props.url).hostname.replace(/^www\./, '') } catch { return '' }
})
const icon = computed(() => sites[host.value])
const initial = computed(() => Array.from((props.title || '').trim() || host.value || '?')[0].toUpperCase())
</script>

<script>
const sites = {
  'music.youtube.com': 'youtube-icon', 'docs.github.com': 'github-icon', 'developers.cloudflare.com': 'cloudflare-icon',
  'figma.com': 'figma', 'dribbble.com': 'dribbble-icon', 'framer.com': 'framer',
  'github.com': 'github-icon', 'vercel.com': 'vercel-icon', 'vuejs.org': 'vue', 'react.dev': 'react',
  'notion.so': 'notion-icon', 'notion.com': 'notion-icon', 'linear.app': 'linear-icon',
  'slack.com': 'slack-icon', 'drive.google.com': 'google-drive-2020', 'fonts.google.com': 'google-fonts-icon',
  'calendar.google.com': 'google-calendar-2020', 'medium.com': 'medium-icon', 'producthunt.com': 'producthunt',
  'reddit.com': 'reddit-icon', 'codepen.io': 'codepen-icon', 'stackoverflow.com': 'stackoverflow-icon',
  'spotify.com': 'spotify-icon', 'open.spotify.com': 'spotify-icon', 'youtube.com': 'youtube-icon',
  'dropbox.com': 'dropbox', 'mail.google.com': 'google-gmail', 'todoist.com': 'todoist-icon',
  'cloudflare.com': 'cloudflare-icon', 'tailwindcss.com': 'tailwindcss-icon',
}
</script>

<style scoped>
.site-mark, .monogram { width: 22px; height: 22px; display: inline-grid; place-items: center; flex: none; border-radius: 6px; transition: transform .16s var(--ease-out), border-color .16s var(--ease-out); }
.site-mark img { width: 18px; height: 18px; object-fit: contain; }
.dark .site-mark:has(img) { background: #fafafa; }
.dark .site-mark img { width: 16px; height: 16px; }
.monogram::before { content: attr(data-initial); }
.monogram { background: var(--surface); border: 1px solid var(--line); color: var(--ink); font-size: 11px; font-weight: 600; }
</style>
