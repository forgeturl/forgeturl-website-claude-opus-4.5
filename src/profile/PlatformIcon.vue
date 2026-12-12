<template>
  <span class="service-icon" :style="{ backgroundColor: service.color }" aria-hidden="true">
    <span v-if="logos[service.icon]" class="glyph" :style="{ maskImage: 'url(' + JSON.stringify(logos[service.icon]) + ')' }"></span>
    <GlobeAltIcon v-else-if="id === 'website'" />
    <EnvelopeIcon v-else-if="id === 'email'" />
    <b v-else-if="id === 'linkedin'" class="linkedin">in</b>
    <b v-else>{{ service.zh[0] }}</b>
  </span>
</template>
<script setup>
import { computed } from 'vue'
import { EnvelopeIcon, GlobeAltIcon } from '@heroicons/vue/24/outline'
import { platforms } from './platforms'
import wechat from 'simple-icons/icons/wechat.svg?inline'
import xiaohongshu from 'simple-icons/icons/xiaohongshu.svg?inline'
import tiktok from 'simple-icons/icons/tiktok.svg?inline'
import bilibili from 'simple-icons/icons/bilibili.svg?inline'
import sinaweibo from 'simple-icons/icons/sinaweibo.svg?inline'
import zhihu from 'simple-icons/icons/zhihu.svg?inline'
import qq from 'simple-icons/icons/qq.svg?inline'
import kuaishou from 'simple-icons/icons/kuaishou.svg?inline'
import douban from 'simple-icons/icons/douban.svg?inline'
import neteasecloudmusic from 'simple-icons/icons/neteasecloudmusic.svg?inline'
import juejin from 'simple-icons/icons/juejin.svg?inline'
import csdn from 'simple-icons/icons/csdn.svg?inline'
import gitee from 'simple-icons/icons/gitee.svg?inline'
import x from 'simple-icons/icons/x.svg?inline'
import instagram from 'simple-icons/icons/instagram.svg?inline'
import youtube from 'simple-icons/icons/youtube.svg?inline'
import github from 'simple-icons/icons/github.svg?inline'
import facebook from 'simple-icons/icons/facebook.svg?inline'
import telegram from 'simple-icons/icons/telegram.svg?inline'
import whatsapp from 'simple-icons/icons/whatsapp.svg?inline'
import threads from 'simple-icons/icons/threads.svg?inline'
import discord from 'simple-icons/icons/discord.svg?inline'
import bluesky from 'simple-icons/icons/bluesky.svg?inline'
import reddit from 'simple-icons/icons/reddit.svg?inline'
import pinterest from 'simple-icons/icons/pinterest.svg?inline'
import medium from 'simple-icons/icons/medium.svg?inline'
import substack from 'simple-icons/icons/substack.svg?inline'
import twitch from 'simple-icons/icons/twitch.svg?inline'
import dribbble from 'simple-icons/icons/dribbble.svg?inline'
import behance from 'simple-icons/icons/behance.svg?inline'
import spotify from 'simple-icons/icons/spotify.svg?inline'
import line from 'simple-icons/icons/line.svg?inline'
import patreon from 'simple-icons/icons/patreon.svg?inline'
import gitlab from 'simple-icons/icons/gitlab.svg?inline'

const logos = { wechat, xiaohongshu, tiktok, bilibili, sinaweibo, zhihu, qq, kuaishou, douban, neteasecloudmusic, juejin, csdn, gitee, x, instagram, youtube, github, facebook, telegram, whatsapp, threads, discord, bluesky, reddit, pinterest, medium, substack, twitch, dribbble, behance, spotify, line, patreon, gitlab }
const props = defineProps({ id: { type: String, required: true } })
const service = computed(() => platforms[props.id])
</script>
<style scoped>
.service-icon { width: 2em; height: 2em; display: inline-grid; place-items: center; color: white; border-radius: 29%; flex: none; }
.service-icon svg, .glyph { width: 62%; height: 62%; }
.glyph { background: currentColor; mask: center / contain no-repeat; }
.linkedin { font-family: Arial, sans-serif; font-size: 1.45em; font-weight: 800; line-height: 1; letter-spacing: -.055em; }
</style>
