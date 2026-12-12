// Keep the accepted domains in sync with api/profile_validation.go.
// Only expose a shortcut when the platform actually uses a public username.
const entries = [
  ['wechat', '微信', 'WeChat', '', '', 'wechat', '13AF63', 'copy'],
  ['xiaohongshu', '小红书', 'RedNote', 'xiaohongshu.com xhslink.com rednote.com', '', 'xiaohongshu', 'FF2442'],
  ['douyin', '抖音', 'Douyin', 'douyin.com iesdouyin.com', '', 'tiktok', '161825'],
  ['bilibili', '哔哩哔哩', 'Bilibili', 'bilibili.com b23.tv', '', 'bilibili', 'F46D96'],
  ['weibo', '微博', 'Weibo', 'weibo.com weibo.cn', 'weibo.com/', 'sinaweibo', 'E73339'],
  ['zhihu', '知乎', 'Zhihu', 'zhihu.com', 'www.zhihu.com/people/', 'zhihu', '1772F6'],
  ['wechatmp', '微信公众号', 'WeChat Official', 'mp.weixin.qq.com', '', 'wechat', '07AD6F'],
  ['qq', 'QQ', 'QQ', '', '', 'qq', '26A5E4', 'copy'],
  ['kuaishou', '快手', 'Kuaishou', 'kuaishou.com gifshow.com', '', 'kuaishou', 'FF4F21'],
  ['douban', '豆瓣', 'Douban', 'douban.com doubanio.com', 'www.douban.com/people/', 'douban', '2CA158'],
  ['netease', '网易云音乐', 'NetEase Music', 'music.163.com 163cn.tv', '', 'neteasecloudmusic', 'E60026'],
  ['juejin', '稀土掘金', 'Juejin', 'juejin.cn', '', 'juejin', '2D79FF'],
  ['csdn', 'CSDN', 'CSDN', 'csdn.net', 'blog.csdn.net/', 'csdn', 'F14736'],
  ['gitee', 'Gitee', 'Gitee', 'gitee.com', 'gitee.com/', 'gitee', 'CE212C'],
  ['jike', '即刻', 'Jike', 'okjike.com web.okjike.com', '', '', 'D6A713'],
  ['sspai', '少数派', 'SSPAI', 'sspai.com', 'sspai.com/u/', '', 'D64135'],
  ['x', 'X', 'X', 'x.com twitter.com', 'x.com/', 'x', '111318'],
  ['instagram', 'Instagram', 'Instagram', 'instagram.com', 'www.instagram.com/', 'instagram', 'E33969'],
  ['youtube', 'YouTube', 'YouTube', 'youtube.com youtu.be', 'www.youtube.com/@', 'youtube', 'FF0033'],
  ['github', 'GitHub', 'GitHub', 'github.com', 'github.com/', 'github', '181B22'],
  ['linkedin', 'LinkedIn', 'LinkedIn', 'linkedin.com', 'www.linkedin.com/in/', '', '0A66C2'],
  ['facebook', 'Facebook', 'Facebook', 'facebook.com fb.com fb.me', 'www.facebook.com/', 'facebook', '1877F2'],
  ['tiktok', 'TikTok', 'TikTok', 'tiktok.com', 'www.tiktok.com/@', 'tiktok', '111118'],
  ['telegram', 'Telegram', 'Telegram', 't.me telegram.me', 't.me/', 'telegram', '289BD9'],
  ['whatsapp', 'WhatsApp', 'WhatsApp', 'wa.me whatsapp.com', 'wa.me/', 'whatsapp', '22B968'],
  ['threads', 'Threads', 'Threads', 'threads.net threads.com', 'www.threads.com/@', 'threads', '151620'],
  ['discord', 'Discord', 'Discord', 'discord.com discord.gg', '', 'discord', '5865F2'],
  ['bluesky', 'Bluesky', 'Bluesky', 'bsky.app', 'bsky.app/profile/', 'bluesky', '0785FF'],
  ['reddit', 'Reddit', 'Reddit', 'reddit.com redd.it', 'www.reddit.com/user/', 'reddit', 'F54900'],
  ['pinterest', 'Pinterest', 'Pinterest', 'pinterest.com pin.it', 'www.pinterest.com/', 'pinterest', 'D80025'],
  ['medium', 'Medium', 'Medium', 'medium.com', 'medium.com/@', 'medium', '14141A'],
  ['substack', 'Substack', 'Substack', 'substack.com', 'substack.com/@', 'substack', 'FF6719'],
  ['twitch', 'Twitch', 'Twitch', 'twitch.tv', 'twitch.tv/', 'twitch', '8845ED'],
  ['dribbble', 'Dribbble', 'Dribbble', 'dribbble.com', 'dribbble.com/', 'dribbble', 'E94589'],
  ['behance', 'Behance', 'Behance', 'behance.net', 'www.behance.net/', 'behance', '1769FF'],
  ['spotify', 'Spotify', 'Spotify', 'spotify.com spotify.link', '', 'spotify', '18B957'],
  ['line', 'LINE', 'LINE', 'line.me lin.ee', '', 'line', '09B743'],
  ['patreon', 'Patreon', 'Patreon', 'patreon.com', 'www.patreon.com/', 'patreon', '21222B'],
  ['gitlab', 'GitLab', 'GitLab', 'gitlab.com', 'gitlab.com/', 'gitlab', 'FC6D26'],
  ['website', '个人网站', 'Website', '*', '', '', '4164E7', 'site'],
  ['email', '邮箱', 'Email', '', '', '', 'E57D36', 'email'],
]

export const platforms = Object.fromEntries(entries.map(([id, zh, en, domains, prefix, icon, color, type = 'url']) =>
  [id, { id, zh, en, domains: domains.split(' '), prefix, icon, color: '#' + color, type }]))
export const themes = { blue: '#4268e8', violet: '#8054d6', coral: '#db5878', amber: '#cc7824', slate: '#47566f' }
export const handlePattern = /^[a-z0-9][a-z0-9_-]{2,29}$/
const reserved = new Set('forgeturl admin administrator support help official system security root login api profile contact'.split(' '))
export function validHandle(value) {
  return handlePattern.test(value) && !reserved.has(value)
}

export function normalizeLink(id, input) {
  const platform = platforms[id]
  const value = input.trim()
  if (!Object.hasOwn(platforms, id) || !value || /[\s\\\u0000-\u001f\u007f]/.test(value)) return ''
  if (platform.type === 'copy') return /^[\w-]{2,64}$/.test(value) ? value : ''
  if (platform.type === 'email') return value.length <= 254 && /^[\w.+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,63}$/.test(value) ? value : ''
  let path = value.replace(/^https?:\/\//i, '')
  const account = value.replace(/^@/, '')
  if (platform.prefix && /^[\w.-]+$/.test(account) && !/^https?:/i.test(value) &&
      (!account.includes('.') || value.startsWith('@') || id === 'bluesky')) {
    path = platform.prefix + account
  }
  if (!path || /^[/.:]/.test(path) || path.startsWith('..') || path.split('/')[0].includes('@')) return ''
  try {
    const url = new URL('https://' + path)
    if (url.username || url.password || url.port || !url.hostname.includes('.') || url.href.length > 1024) return ''
    if (platform.domains.some(domain => domain === '*' || url.hostname === domain || url.hostname.endsWith('.' + domain))) {
      return url.href
    }
  } catch { /* incomplete address while typing */ }
  return ''
}

export function linkCaption(link) {
  const p = platforms[link.platform]
  if (!p || !link.value) return ''
  if (p.type === 'copy' || p.type === 'email') return link.value
  try {
    const url = new URL(link.value)
    const host = url.hostname.replace(/^www\./, '')
    const full = host + url.pathname.replace(/\/$/, '')
    const prefix = p.prefix.replace(/^www\./, '')
    const account = prefix && full.startsWith(prefix) && full.slice(prefix.length)
    if (account && !account.includes('/') && !link.label) return '@' + decodeURIComponent(account)
    return p.type === 'site' || link.label ? host : decodeURIComponent(full)
  } catch { return '' }
}
