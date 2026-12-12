import { guidePages } from './guides.js'

export const SITE_URL = 'https://forgeturl.com'
const documents = ['/privacy', '/terms', '/changelog']
export const PUBLIC_PAGES = ['/', '/zh/', ...documents.flatMap(path => [path, '/zh' + path]), ...Object.keys(guidePages)]

export const homeContent = {
  en: {
    title: 'ForgetURL — Online Bookmark Manager & Link Organizer',
    description: 'ForgetURL is a free, open-source bookmark manager. Import, search and share bookmarks, or create a public profile with one link to your social accounts.',
    heading: 'How to use ForgetURL',
    intro: 'ForgetURL is an open-source online bookmark manager. Give each project its own page and group related links into collections.',
    faqTitle: 'Questions about ForgetURL',
    sourceLabel: 'Explore the open-source project',
    sourceText: 'Read the source code, report an issue, or follow product updates on GitHub.',
    faq: [
      ['What can I do with ForgetURL?', 'Create bookmark pages, group links into collections, add titles and tags, and drag links to reorder them. Search by title, URL, tags or sub-links. You can also put your social accounts and website on a public profile at forgeturl.com/@username.'],
      ['How do I import browser bookmarks?', 'Export bookmarks from your browser as an HTML file. In ForgetURL, open Add Link, choose Import, select the file, and review the folders and links before saving. Nested folders are flattened into their parent.'],
      ['Can I share a bookmark collection?', 'Yes. Generate a sharing link for a page and choose the available sharing permission. Visitors can browse a valid shared page without signing in. Editing requires sign-in and an editable share. Treat sharing links as access links and send them only to the intended people.'],
      ['Can I access bookmarks on different devices?', 'Yes. Sign in to the same account in a browser on another device to access your saved pages and collections. No browser extension is required to use the website.'],
      ['How do I sign in?', 'ForgetURL supports Google, GitHub, and WeChat sign-in. Choose a provider on the homepage, sign in, create a page, and start adding links.'],
      ['Is ForgetURL open source?', 'Yes. The frontend and server repositories are public on GitHub. The website footer links to the privacy policy and terms of service.']
    ]
  },
  'zh-CN': {
    title: 'ForgetURL — 在线书签管理工具，整理、搜索与分享链接',
    description: 'ForgetURL 是免费的开源在线书签管理工具。导入浏览器 HTML 书签，按标题、网址或标签搜索，跨设备访问和分享收藏。创建个人主页，用一个链接或二维码分享你的社交账号和个人网站。',
    heading: '使用指南',
    intro: 'ForgetURL 是开源的在线书签管理工具。一个项目建一页，相关链接放进同一个合集。',
    faqTitle: '常见问题',
    sourceLabel: '查看开源项目',
    sourceText: '在 GitHub 查看源码、提交问题，或关注产品更新。',
    faq: [
      ['ForgetURL 可以用来做什么？', '你可以创建书签页、用合集整理链接、添加标题和标签，并拖拽调整顺序。搜索支持标题、网址、标签和子链接。还可以创建个人主页，通过 forgeturl.com/@用户名 分享社交账号和个人网站。'],
      ['如何导入浏览器书签？', '先在浏览器中将书签导出为 HTML 文件。在 ForgetURL 打开“添加链接”，选择“导入”并选取文件，检查文件夹和链接预览后保存。嵌套文件夹会合并到上一级。'],
      ['可以把收藏分享给别人吗？', '可以。为页面生成分享链接，并选择可用的分享权限。访客无需登录即可浏览有效的分享页面；编辑需要登录，且分享本身必须允许编辑。请只把链接发给预期的接收者。'],
      ['可以跨设备使用吗？', '可以。在其他设备的浏览器中登录同一账号，即可访问已保存的页面和合集。使用网站无需安装浏览器扩展。'],
      ['如何登录和开始使用？', 'ForgetURL 支持 Google、GitHub 和微信登录。在首页选择一种登录方式，登录后创建页面，即可添加链接。'],
      ['ForgetURL 是开源的吗？', '是的，前端和服务端源码均公开在 GitHub。你可以在网站页脚查看隐私政策和服务条款。']
    ]
  }
}

export function publicLocale(path) {
  if (guidePages[path]) return guidePages[path].locale
  if (path === '/zh' || path === '/zh/') return 'zh-CN'
  if (PUBLIC_PAGES.includes(path)) return path.startsWith('/zh/') ? 'zh-CN' : 'en'
  return null
}

export function pageSeo(path, locale = 'en') {
  const normalized = path === '/zh' ? '/zh/' : path
  const isHome = normalized === '/' || normalized === '/zh/'
  const guide = guidePages[normalized]
  const content = homeContent[locale] || (locale === 'zh-TW' ? homeContent['zh-CN'] : homeContent.en)
  const secondary = {
    '/zh/privacy': ['隐私政策 — ForgetURL', '了解 ForgetURL 在线书签管理服务收集哪些信息、如何使用和保护你的数据，以及如何联系我们行使你的权利。'],
    '/zh/terms': ['服务条款 — ForgetURL', '阅读 ForgetURL 的服务条款，了解账号管理、书签与分享内容的使用规则、用户责任和服务范围。'],
    '/zh/changelog': ['更新日志 — ForgetURL 产品动态', '查看 ForgetURL 的最新版本与改进，了解书签整理、链接编辑、浏览器书签导入、搜索和分享功能的变化。'],
    '/privacy': ['Privacy Policy — ForgetURL', 'Read the ForgetURL privacy policy: what information the bookmark management service collects, how it is used, and how to contact us about your data.'],
    '/terms': ['Terms of Service — ForgetURL', 'Read the terms of service for using ForgetURL, including account responsibilities, acceptable use, shared content, and the bookmark management service.'],
    '/changelog': ['Changelog — ForgetURL Product Updates', 'Follow ForgetURL product updates, improvements, and fixes for bookmark organization, link editing, browser bookmark import, and sharing.']
  }[normalized]
  const indexable = PUBLIC_PAGES.includes(normalized) && publicLocale(normalized) === locale
  const canonical = indexable ? SITE_URL + normalized : null
  const heading = guide?.title || (isHome ? content.title : secondary?.[0]) || 'ForgetURL'
  const title = heading.includes('ForgetURL') ? heading : heading + ' | ForgetURL'
  const description = isHome ? content.description : guide?.description || secondary?.[1] || 'Open your ForgetURL bookmark workspace or shared page.'
  const language = locale
  const base = normalized.replace(/^\/zh\//, '/')
  const translatedPath = lang => lang === 'zh-CN' ? '/zh' + base : base
  const alternates = indexable ? ['en', 'zh-CN', 'x-default'].map(lang => [lang, SITE_URL + translatedPath(lang)]) : []
  const mainEntity = guide ? canonical + '#article' : isHome ? SITE_URL + '/#application' : null
  const graph = indexable ? [
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: 'ForgetURL', inLanguage: ['en', 'zh-CN'] },
    { '@type': 'WebPage', '@id': `${canonical}#webpage`, url: canonical, name: title, description, inLanguage: language, isPartOf: { '@id': `${SITE_URL}/#website` },
      ...(mainEntity ? { mainEntity: { '@id': mainEntity } } : {}) },
    ...(guide ? [
      { '@type': 'TechArticle', '@id': mainEntity, url: canonical, headline: guide.title, description,
        inLanguage: language, mainEntityOfPage: { '@id': canonical + '#webpage' },
        about: { '@type': 'SoftwareApplication', '@id': SITE_URL + '/#application', name: 'ForgetURL', url: SITE_URL + '/' } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'ForgetURL', item: SITE_URL + (language === 'zh-CN' ? '/zh/' : '/') },
        { '@type': 'ListItem', position: 2, name: guide.label, item: canonical }
      ] }
    ] : []),
    ...(isHome ? [{ '@type': 'SoftwareApplication', '@id': `${SITE_URL}/#application`, name: 'ForgetURL', url: `${SITE_URL}/`, applicationCategory: 'ProductivityApplication', operatingSystem: 'Web browser', description, sameAs: ['https://github.com/forgeturl/forgeturl-server', 'https://github.com/forgeturl/forgeturl-website-claude-opus-4.5'], featureList: language === 'zh-CN' ? ['书签页与合集', '页面内搜索', 'HTML 书签导入', '书签页分享', '个人主页与社交链接分享'] : ['Bookmark pages and collections', 'Link search', 'Browser bookmark HTML import', 'Page sharing', 'Public profiles with social links'], inLanguage: ['en', 'zh-CN'] }] : [])
  ] : []
  return { title, description, canonical, language, alternates, graph, robots: indexable ? 'index, follow, max-image-preview:large' : 'noindex, nofollow' }
}

export const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])

export function seoHead(seo) {
  const meta = (name, content, attribute = 'name') => `<meta ${attribute}="${name}" content="${escapeHtml(content)}">`
  return [
    `<title>${escapeHtml(seo.title)}</title>`,
    meta('description', seo.description), meta('robots', seo.robots),
    ...(seo.canonical ? [
      `<link rel="canonical" href="${seo.canonical}">`,
      ...seo.alternates.map(([lang, href]) => `<link rel="alternate" hreflang="${lang}" href="${href}">`),
      meta('og:type', seo.graph.some(item => item['@type'] === 'TechArticle') ? 'article' : 'website', 'property'), meta('og:site_name', 'ForgetURL', 'property'),
      meta('og:title', seo.title, 'property'), meta('og:description', seo.description, 'property'),
      meta('og:url', seo.canonical, 'property'), meta('og:locale', seo.language === 'zh-CN' ? 'zh_CN' : 'en_US', 'property'),
      meta('og:image', `${SITE_URL}/social-card.png`, 'property'), meta('og:image:width', '1200', 'property'), meta('og:image:height', '630', 'property'),
      meta('og:image:alt', seo.language === 'zh-CN' ? 'ForgetURL 在线书签管理工具' : 'ForgetURL online bookmark manager', 'property'),
      meta('twitter:card', 'summary_large_image'), meta('twitter:title', seo.title), meta('twitter:description', seo.description), meta('twitter:image', `${SITE_URL}/social-card.png`),
      `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': seo.graph }).replace(/</g, '\\u003c')}</script>`
    ] : [])
  ].join('\n')
}

// Replace the complete managed block so private routes cannot retain homepage schema.
export function applySeo(path, locale) {
  if (typeof document === 'undefined') return
  const seo = pageSeo(path, locale)
  document.querySelectorAll('[data-seo-managed]').forEach(node => node.remove())
  document.querySelector('title')?.remove()
  const template = document.createElement('template')
  template.innerHTML = seoHead(seo)
  for (const node of template.content.children) node.setAttribute('data-seo-managed', '')
  document.head.append(template.content)
  document.documentElement.lang = seo.language
}
