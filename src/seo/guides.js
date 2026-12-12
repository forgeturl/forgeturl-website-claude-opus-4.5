// Only these routes are public. Article bodies live in the lazy-loaded guide view.
export const guideTopics = ['import', 'search', 'share']
export const guidePath = (topic, locale) =>
  (locale === 'zh-CN' ? '/zh' : '') + '/guides/' + topic + '-bookmarks'

const summaries = {
  'zh-CN': {
    import: {
      label: '导入浏览器书签',
      title: '如何把浏览器书签导入 ForgetURL？',
      description: '将浏览器书签导出为 HTML 文件，在 ForgetURL 预览后导入。了解多级文件夹如何转换为合集，以及怎样把书签放入指定合集。',
      teaser: '用 HTML 文件一次迁移收藏，导入前先核对文件夹和链接。'
    },
    search: {
      label: '快速找到收藏',
      title: '如何按网址、标题或标签搜索书签？',
      description: '在 ForgetURL 当前书签页搜索标题、网址、标签和子链接。学习使用斜杠、方向键和回车键查找并打开链接，以及排查没有匹配结果的原因。',
      teaser: '不记得网页标题时，试试域名、标签和键盘快捷键。'
    },
    share: {
      label: '分享一页链接',
      title: '如何分享书签页并控制编辑权限？',
      description: '使用 ForgetURL 分享一整页书签，选择只读链接或编辑链接。了解访客是否需要登录、加入我的空间的作用，以及如何停用原链接。',
      teaser: '把整页资料发给朋友，或邀请同事一起更新链接。'
    }
  },
  en: {
    import: {
      label: 'Import browser bookmarks',
      title: 'How to import browser bookmarks into ForgetURL',
      description: 'Import bookmarks from a browser HTML export into ForgetURL. Preview links, see what happens to nested folders and choose a destination collection.',
      teaser: 'Move your links with an HTML file and check the folders before importing.'
    },
    search: {
      label: 'Find a saved link',
      title: 'How to search bookmarks by title, URL or tag',
      description: 'Search the current ForgetURL page for bookmark titles, URLs, tags and sublinks. Use keyboard shortcuts to open results and check for missing links.',
      teaser: 'Try a domain, a tag or a keyboard shortcut when you forget a page title.'
    },
    share: {
      label: 'Share a bookmark page',
      title: 'How to share bookmarks and manage edit access',
      description: 'Share a page of bookmarks with a read-only or editable link in ForgetURL. Learn when guests need to sign in and how to disable a shared link.',
      teaser: 'Send a reading list to a friend or let a teammate update your project links.'
    }
  }
}

export const guidePages = Object.fromEntries(Object.entries(summaries).flatMap(([locale, entries]) =>
  guideTopics.map(topic => {
    const path = guidePath(topic, locale)
    return [path, { ...entries[topic], path, topic, locale }]
  })
))
export const guidesFor = locale => guideTopics.map(topic => guidePages[guidePath(topic, locale)])
