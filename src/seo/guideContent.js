// Keep full articles out of the initial application bundle.
export const guideContent = {
  'zh-CN': {
    import: {
      answer: '在电脑上把浏览器书签导出为 HTML 文件。打开 ForgetURL 的目标页面，在页面顶部选择「添加链接」和「导入」，选取文件并核对预览后，再确认导入。',
      stepsTitle: '怎样保留原来的文件夹？',
      steps: [
        ['准备 HTML 文件', '在 Chrome 的书签管理器里打开更多菜单，选择「导出书签」。在 Firefox 中，可以从书签管理窗口的「导入和备份」菜单导出 HTML。保留一份原文件，方便核对。'],
        ['选好导入位置', '在「我的空间」新建或打开一个书签页，从页面顶部发起导入。若从某个合集的加号进入，导入的链接会集中放进这个合集。'],
        ['核对预览再确认', '检查文件夹、书签标题和链接总数，确认后点击显示导入数量的按钮。完成后，用一个熟悉的域名搜索当前页，确认链接已到位。']
      ],
      tableTitle: '文件夹会怎样转换？',
      columns: ['HTML 文件中的内容', '从页面顶部导入的结果'],
      rows: [
        ['书签栏里的「设计」文件夹', '创建「设计」合集'],
        ['「设计」下面的「字体」子文件夹', '其中的链接合并到「设计」合集'],
        ['散落在书签栏里的网址', '集中放进默认的导入合集']
      ],
      tipTitle: '为什么预览里的书签变少了？',
      tip: '导入器只识别有效的 HTTP 和 HTTPS 链接，空文件夹和浏览器内部地址会被跳过。如果只想添加几个网址，可以直接用「批量添加」粘贴链接。'
    },
    search: {
      answer: '打开对应的书签页，在快速搜索框里输入标题、网址片段、标签或子链接内容。ForgetURL 在当前页内匹配，不区分英文字母大小写。',
      stepsTitle: '忘了标题，怎么找回网址？',
      steps: [
        ['先选页面', '例如你把项目资料放在「网站改版」页，就先打开这一页。手机上可以从左上角的菜单切换页面。'],
        ['从记得的片段开始', '如果只记得设计稿在 Figma，输入 figma 就能匹配网址中含有这个词的书签。保存时添加过「设计」标签，也可以搜这个标签。'],
        ['打开匹配结果', '手机上直接轻点链接。电脑上只剩一条匹配时，按回车即可打开。有多条匹配时，先用方向键选中一条，再按回车。']
      ],
      tableTitle: '搜索书签的键盘快捷键',
      columns: ['按键', '操作'],
      rows: [
        ['/ 或 Ctrl + K（Mac 用 ⌘ K）', '聚焦搜索框'],
        ['↓ 或 ↑', '选择下一个或上一个结果'],
        ['Enter', '打开唯一或已选中的结果'],
        ['Esc', '从结果返回搜索框，在输入框中再按一次可清空搜索']
      ],
      tipTitle: '为什么搜索不到？',
      tip: '请先确认当前页面，清除已选的子链接筛选条件，再试试更短的关键词。搜索匹配你保存的书签信息，不会检索目标网站的全文。'
    },
    share: {
      answer: '打开要分享的书签页，点击「分享」，选择权限并生成链接。持有有效链接的人无需登录即可查看。共同编辑需要使用允许编辑的链接并登录。',
      stepsTitle: '怎样把一组资料发给别人？',
      steps: [
        ['检查整个页面', '分享的范围是整个书签页。只想分享部分链接时，先为这些资料单独建一页，检查其中是否包含私人链接。'],
        ['选择权限再复制', '发送阅读清单时用只读链接。邀请同事一起补充资料时，选择编辑链接。确认权限后生成并复制对应的链接。'],
        ['让对方随时找得到', '对方登录后可以把分享页加入自己的空间。这个入口指向原页面，原作者的更新也会显示在这里。']
      ],
      tableTitle: '三种分享链接有什么区别？',
      columns: ['链接类型', '适用场景'],
      rows: [
        ['只读链接', '供他人浏览，不允许编辑'],
        ['编辑链接', '让登录后的协作者一起编辑资料'],
        ['超级链接', '允许编辑和删除内容，只给可信任的协作者']
      ],
      tipTitle: '如何停止分享？',
      tip: '在原页面打开「分享」，展开对应的链接类型，点击「停用链接」并确认。若生成过多种链接，需要逐一检查。从自己的空间移除分享页只会移除入口。'
    }
  },
  en: {
    import: {
      answer: 'Export bookmarks from your desktop browser as an HTML file. Open the destination page in ForgetURL, choose Add Link and then Import. Select the file, check the preview and confirm the import.',
      stepsTitle: 'How can I keep my folders?',
      steps: [
        ['Export your bookmarks', 'In Chrome, use the menu in Bookmark Manager to export bookmarks. In Firefox, open the Library and use Import and Backup to export HTML. Keep the original file so you can check the result.'],
        ['Choose the destination', 'Create or open a page in My Space and start from Add Link at the top. Starting from the plus button inside a collection puts all imported links in that one collection.'],
        ['Check the preview', 'Review folder names, titles and the total link count. Confirm with the import button showing the count. Search the page for a familiar domain to verify the result.']
      ],
      tableTitle: 'Where do nested folders go?',
      columns: ['In the exported file', 'After a page-level import'],
      rows: [
        ['A Design folder on the bookmarks bar', 'A Design collection'],
        ['A Fonts folder inside Design', 'Its links join the Design collection'],
        ['Loose links on the bookmarks bar', 'A default collection for imported bookmarks']
      ],
      tipTitle: 'Why are some bookmarks missing?',
      tip: 'Only valid HTTP and HTTPS links are imported. Empty folders and internal browser addresses are skipped. For a handful of URLs, you can also paste them into the batch entry tab.'
    },
    search: {
      answer: 'Open a bookmark page and type part of a title, URL, tag or sublink in Quick search. ForgetURL searches the current page and ignores letter case.',
      stepsTitle: 'How do I find a link if I forgot its title?',
      steps: [
        ['Select the right page', 'If you saved a design brief on a Website redesign page, open that page first. On mobile, use the menu at the top left to switch pages.'],
        ['Search for a fragment', 'If you remember using Figma, try figma. This finds bookmarks containing that word in the URL even if their titles only mention a project. A tag you added, such as design, works too.'],
        ['Open the result', 'Tap a link on mobile. On a keyboard, press Enter when only one match remains. For multiple matches, select a result with the arrow keys and then press Enter.']
      ],
      tableTitle: 'Bookmark search shortcuts',
      columns: ['Key', 'Action'],
      rows: [['/ or Ctrl + K (⌘ K on Mac)', 'Focus search'], ['↓ or ↑', 'Select the next or previous result'], ['Enter', 'Open a single or selected match'], ['Esc', 'Return to search from a result. Press again in the field to clear it.']],
      tipTitle: 'Why is a link missing?',
      tip: 'Check the selected page, clear any sublink filter and try a shorter query. Search matches saved bookmark details. It does not scan the full text of external websites.'
    },
    share: {
      answer: 'Open a bookmark page, select Share and generate a link with the access you want. Anyone with a valid link can view the page without signing in. Editing requires both sign-in and a link with edit access.',
      stepsTitle: 'How can I send a collection of links?',
      steps: [
        ['Check the entire page', 'Sharing covers the whole page. To send a subset, create a dedicated page with just those bookmarks and check for private links before sharing.'],
        ['Choose access and copy the link', 'Use a read-only link to send a reading list. Choose an edit link to let a teammate add resources. Generate and copy the link for that permission.'],
        ['Keep the shared page handy', 'Recipients can sign in and add the shared page to My Space. This creates a shortcut to the original page so they can see future updates.']
      ],
      tableTitle: 'Which share link should I use?',
      columns: ['Link type', 'What recipients can do'],
      rows: [['Read-only link', 'Browse the page without editing it'], ['Edit link', 'Sign in and edit the shared page'], ['Super link', 'Edit and delete content. Reserve this for trusted collaborators.']],
      tipTitle: 'How do I stop sharing?',
      tip: 'Open Share on the original page, expand the link type, select Disable link and confirm. Check each active link separately. Removing a shortcut from My Space only removes that shortcut.'
    }
  }
}
