const PRIVATE_HOST_SUFFIXES = [
  '.localhost',
  '.local',
  '.internal',
  '.lan',
  '.home',
  '.home.arpa',
  '.intranet',
  '.corp',
  '.localdomain',
  '.test',
  '.invalid',
  '.example',
]

const IPV4_RE = /^\d{1,3}(?:\.\d{1,3}){3}$/

export const MONOGRAM_TONES = ['blue', 'violet', 'amber', 'emerald', 'rose', 'cyan', 'indigo', 'orange']

// Multi-color official SVG marks bundled under /public/sites/*.svg.
export const PUBLIC_SITE_ICONS = {
  'music.youtube.com': 'youtube-icon',
  'docs.github.com': 'github-icon',
  'developers.cloudflare.com': 'cloudflare-icon',
  'figma.com': 'figma',
  'dribbble.com': 'dribbble-icon',
  'framer.com': 'framer',
  'github.com': 'github-icon',
  'vercel.com': 'vercel-icon',
  'vuejs.org': 'vue',
  'react.dev': 'react',
  'reactjs.org': 'react',
  'notion.so': 'notion-icon',
  'notion.site': 'notion-icon',
  'notion.com': 'notion-icon',
  'linear.app': 'linear-icon',
  'slack.com': 'slack-icon',
  'drive.google.com': 'google-drive-2020',
  'docs.google.com': 'google-drive-2020',
  'fonts.google.com': 'google-fonts-icon',
  'calendar.google.com': 'google-calendar-2020',
  'mail.google.com': 'google-gmail',
  'gmail.com': 'google-gmail',
  'medium.com': 'medium-icon',
  'producthunt.com': 'producthunt',
  'reddit.com': 'reddit-icon',
  'redd.it': 'reddit-icon',
  'codepen.io': 'codepen-icon',
  'stackoverflow.com': 'stackoverflow-icon',
  'spotify.com': 'spotify-icon',
  'open.spotify.com': 'spotify-icon',
  'youtube.com': 'youtube-icon',
  'youtu.be': 'youtube-icon',
  'dropbox.com': 'dropbox',
  'todoist.com': 'todoist-icon',
  'cloudflare.com': 'cloudflare-icon',
  'tailwindcss.com': 'tailwindcss-icon',
}

// High-frequency domestic & global brands rendered from bundled simple-icons.
export const BRAND_SITE_ICONS = {
  'bilibili.com': { icon: 'bilibili', color: '#00A1D6' },
  'b23.tv': { icon: 'bilibili', color: '#00A1D6' },
  'zhihu.com': { icon: 'zhihu', color: '#0066FF' },
  'juejin.cn': { icon: 'juejin', color: '#1E80FF' },
  'xiaohongshu.com': { icon: 'xiaohongshu', color: '#FF2442' },
  'xhslink.com': { icon: 'xiaohongshu', color: '#FF2442' },
  'weixin.qq.com': { icon: 'wechat', color: '#07C160' },
  'wechat.com': { icon: 'wechat', color: '#07C160' },
  'weibo.com': { icon: 'sinaweibo', color: '#E6162D' },
  'weibo.cn': { icon: 'sinaweibo', color: '#E6162D' },
  'douban.com': { icon: 'douban', color: '#007722' },
  'csdn.net': { icon: 'csdn', color: '#FC5531' },
  'gitee.com': { icon: 'gitee', color: '#C71D23' },
  'music.163.com': { icon: 'neteasecloudmusic', color: '#C20C0C' },
  'qq.com': { icon: 'qq', color: '#12B7F5' },
  'kuaishou.com': { icon: 'kuaishou', color: '#FF4906' },
  'douyin.com': { icon: 'tiktok', color: '#18181B' },
  'tiktok.com': { icon: 'tiktok', color: '#18181B' },
  'taobao.com': { icon: 'taobao', color: '#FF5000' },
  'tmall.com': { icon: 'taobao', color: '#FF0036' },
  'aliyun.com': { icon: 'alibabacloud', color: '#FF6A00' },
  'alibabacloud.com': { icon: 'alibabacloud', color: '#FF6A00' },
  'baidu.com': { icon: 'baidu', color: '#2932E1' },
  'x.com': { icon: 'x', color: '#18181B' },
  'twitter.com': { icon: 'x', color: '#18181B' },
  'discord.com': { icon: 'discord', color: '#5865F2' },
  'discord.gg': { icon: 'discord', color: '#5865F2' },
  't.me': { icon: 'telegram', color: '#26A5E4' },
  'telegram.org': { icon: 'telegram', color: '#26A5E4' },
  'whatsapp.com': { icon: 'whatsapp', color: '#25D366' },
  'instagram.com': { icon: 'instagram', color: '#E4405F' },
  'facebook.com': { icon: 'facebook', color: '#0866FF' },
  'threads.net': { icon: 'threads', color: '#18181B' },
  'threads.com': { icon: 'threads', color: '#18181B' },
  'twitch.tv': { icon: 'twitch', color: '#9146FF' },
  'behance.net': { icon: 'behance', color: '#1769FF' },
  'pinterest.com': { icon: 'pinterest', color: '#BD081C' },
  'substack.com': { icon: 'substack', color: '#FF6719' },
  'line.me': { icon: 'line', color: '#00C300' },
  'patreon.com': { icon: 'patreon', color: '#18181B' },
  'bsky.app': { icon: 'bluesky', color: '#0285FF' },
  'gitlab.com': { icon: 'gitlab', color: '#FC6D26' },
  'bitbucket.org': { icon: 'bitbucket', color: '#0052CC' },
  'claude.ai': { icon: 'claude', color: '#D97757' },
  'anthropic.com': { icon: 'anthropic', color: '#18181B' },
  'huggingface.co': { icon: 'huggingface', color: '#FF9D00' },
  'gemini.google.com': { icon: 'googlegemini', color: '#4E86F5' },
  'perplexity.ai': { icon: 'perplexity', color: '#1FB8CD' },
  'docker.com': { icon: 'docker', color: '#2496ED' },
  'kubernetes.io': { icon: 'kubernetes', color: '#326CE5' },
  'npmjs.com': { icon: 'npm', color: '#CB3837' },
  'pypi.org': { icon: 'pypi', color: '#3775A9' },
  'developer.mozilla.org': { icon: 'mdnwebdocs', color: '#18181B' },
  'wikipedia.org': { icon: 'wikipedia', color: '#18181B' },
  'leetcode.com': { icon: 'leetcode', color: '#FFA116' },
  'leetcode.cn': { icon: 'leetcode', color: '#FFA116' },
  'netlify.com': { icon: 'netlify', color: '#00C7B7' },
  'supabase.com': { icon: 'supabase', color: '#3ECF8E' },
  'firebase.google.com': { icon: 'firebase', color: '#DD2C00' },
  'stripe.com': { icon: 'stripe', color: '#635BFF' },
  'apple.com': { icon: 'apple', color: '#18181B' },
  'steampowered.com': { icon: 'steam', color: '#171A21' },
  'steamcommunity.com': { icon: 'steam', color: '#171A21' },
  'atlassian.com': { icon: 'jira', color: '#0052CC' },
  'trello.com': { icon: 'trello', color: '#0052CC' },
  'asana.com': { icon: 'asana', color: '#F06A6A' },
  'miro.com': { icon: 'miro', color: '#050038' },
  'airtable.com': { icon: 'airtable', color: '#18BFFF' },
  'raycast.com': { icon: 'raycast', color: '#FF6363' },
  'obsidian.md': { icon: 'obsidian', color: '#7C3AED' },
  'chromewebstore.google.com': { icon: 'googlechrome', color: '#4285F4' },
  'google.com': { icon: 'google', color: '#4285F4' },
}

export function parseBookmarkUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null
  try {
    const parsed = new URL(rawUrl.trim())
    const host = parsed.hostname.toLowerCase().replace(/\.$/, '').replace(/^www\./, '')
    return {
      url: parsed.href,
      origin: parsed.origin,
      protocol: parsed.protocol,
      hostname: parsed.hostname.toLowerCase().replace(/\.$/, ''),
      host,
    }
  } catch {
    return null
  }
}

export function isPublicHost(hostname) {
  if (!hostname || typeof hostname !== 'string') return false
  const host = hostname.toLowerCase().trim().replace(/\.$/, '')
  if (!host || host.length > 253 || host === 'localhost' || !host.includes('.')) return false
  if (host.includes(':') || IPV4_RE.test(host)) return false
  if (PRIVATE_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))) return false
  const labels = host.split('.')
  if (labels.length < 2) return false
  if (/^\d+$/.test(labels[labels.length - 1])) return false
  return labels.every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))
}

export function lookupBundledSite(host) {
  if (!host || typeof host !== 'string') return null
  const normalized = host.toLowerCase().replace(/\.$/, '').replace(/^www\./, '')
  const parts = normalized.split('.')
  for (let i = 0; i <= parts.length - 2; i++) {
    const candidate = parts.slice(i).join('.')
    if (PUBLIC_SITE_ICONS[candidate]) {
      return { type: 'public', icon: PUBLIC_SITE_ICONS[candidate] }
    }
    if (BRAND_SITE_ICONS[candidate]) {
      return { type: 'brand', ...BRAND_SITE_ICONS[candidate] }
    }
  }
  return null
}

export function remoteFaviconCandidates(rawUrl, apiBaseUrl = '') {
  const parsed = parseBookmarkUrl(rawUrl)
  if (!parsed || (parsed.protocol !== 'http:' && parsed.protocol !== 'https:')) return []

  const candidates = []
  const direct = `${parsed.origin}/favicon.ico`
  if (isPublicHost(parsed.hostname)) {
    const base = String(apiBaseUrl || '').replace(/\/+$/, '')
    if (base) {
      candidates.push(`${base}/space/favicon?host=${encodeURIComponent(parsed.hostname)}`)
    }
    candidates.push(direct)
  } else {
    // Private/intranet/localhost URLs never go to the proxy; try same-origin browser fetch only.
    candidates.push(direct)
  }
  return candidates
}

export function monogramTone(seed) {
  const text = String(seed || '').toLowerCase().trim()
  let hash = 2166136261
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return MONOGRAM_TONES[(hash >>> 0) % MONOGRAM_TONES.length]
}

export function monogramInitial(title, host) {
  const source = String(title || '').trim() || String(host || '').trim() || '?'
  return Array.from(source)[0].toUpperCase()
}

// Per-tab memory caches to prevent flickering or repeated 404 requests.
const failedUrls = new Set()
const resolvedByOrigin = new Map()

export function isFaviconFailed(src) {
  return failedUrls.has(src)
}

export function markFaviconFailed(src, cacheKey = '') {
  if (src) failedUrls.add(src)
  if (cacheKey && resolvedByOrigin.get(cacheKey) === src) {
    resolvedByOrigin.delete(cacheKey)
  }
}

export function getCachedFavicon(key) {
  return resolvedByOrigin.get(key) || ''
}

export function rememberFavicon(key, src) {
  if (key && src) resolvedByOrigin.set(key, src)
}
