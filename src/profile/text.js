import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const messages = {
  profile: ['个人主页', 'Public profile'], workspace: ['我的空间', 'My space'],
  preview: ['实时预览', 'Live preview'], edit: ['编辑', 'Edit'], view: ['查看主页', 'View page'],
  intro: ['用一个链接，分享你的社交账号。', 'One link for all your social accounts.'],
  identity: ['个人资料', 'About you'], name: ['显示名称', 'Display name'], nameHint: ['你的名字或昵称', 'Your name or nickname'],
  handle: ['主页地址', 'Profile URL'], handleHint: ['3–30 位，字母或数字开头，可含下划线和短横线。', 'Use 3–30 lowercase letters, digits, _ or -. Start with a letter or digit.'],
  bio: ['简介', 'Bio'], bioHint: ['简单介绍一下自己', 'A little about you'],
  upload: ['上传头像', 'Upload photo'], change: ['更换头像', 'Change photo'], remove: ['移除', 'Remove'],
  theme: ['主题色', 'Theme'], blue: ['晴空蓝', 'Sky'], violet: ['鸢尾紫', 'Iris'], coral: ['珊瑚粉', 'Coral'], amber: ['琥珀橙', 'Amber'], slate: ['石墨灰', 'Graphite'],
  links: ['社交链接', 'Social links'], add: ['添加链接', 'Add link'], editLink: ['编辑链接', 'Edit link'],
  noLinks: ['添加第一个社交账号', 'Add your first account'],
  search: ['搜索平台', 'Search platforms'], popular: ['常用', 'Popular'], china: ['国内平台', 'China'], global: ['海外平台', 'International'],
  none: ['没找到平台？可以添加自定义网址。', 'No matches. Add a custom website instead.'],
  url: ['主页链接', 'Profile link'], account: ['账号', 'Account'], urlOrName: ['主页链接或用户名', 'Profile link or username'],
  fullUrl: ['粘贴完整的分享链接', 'Paste the full share URL'], label: ['自定义标题', 'Custom title'], optional: ['选填', 'Optional'],
  cancel: ['取消', 'Cancel'], done: ['完成', 'Done'], back: ['返回', 'Back'], moveUp: ['上移', 'Move up'], moveDown: ['下移', 'Move down'],
  publish: ['发布主页', 'Publish'], update: ['更新主页', 'Update'], hide: ['取消公开', 'Unpublish'], unpublished: ['未公开', 'Private'],
  live: ['已公开', 'Public'], changed: ['修改尚未发布', 'Unpublished edits'], saving: ['正在保存…', 'Saving…'],
  privacy: ['发布后，任何人都可以查看这里填写的资料和链接。你的私人书签始终保密。', 'Anyone can see the details and links you publish here. Your private bookmarks stay private.'],
  confirmHide: ['取消公开后，访客将无法查看主页。资料和地址会为你保留。确定继续吗？', 'Unpublish this page? Your details and address will be kept for you.'],
  confirmRename: ['修改地址后，旧链接将失效，原用户名可以被他人使用。确定继续吗？', 'Change address? Your previous link will stop working and someone else may claim it.'],
  discard: ['还有未发布的修改，确定离开吗？', 'Leave without publishing your changes?'],
  saved: ['主页已发布', 'Profile published'], hidden: ['主页已取消公开', 'Profile unpublished'],
  loading: ['加载中…', 'Loading…'], failed: ['暂时无法加载，请稍后再试。', 'Could not load the page. Please try again.'],
  missing: ['主页暂不可用', 'Profile unavailable'], missingInfo: ['地址可能有误，或主页尚未公开。', 'Check the address. This profile may be private.'],
  retry: ['重试', 'Retry'], create: ['创建我的主页', 'Create my profile'], share: ['分享', 'Share'], sharePage: ['分享主页', 'Share profile'],
  copy: ['复制', 'Copy'], copyUrl: ['复制链接', 'Copy link'], copied: ['已复制', 'Copied'], manual: ['请长按或选中文字复制', 'Select the text to copy it'],
  email: ['邮箱', 'Email'], avatarError: ['请选用 8 MB 以内的 JPG、PNG 或 WebP 图片。', 'Use a JPG, PNG or WebP up to 8 MB.'],
  handleError: ['请检查主页地址，或换一个用户名。', 'Check the address or choose another username.'],
  taken: ['这个地址已被使用，请换一个用户名。', 'This address is already taken. Try another username.'],
  identityError: ['请填写显示名称。', 'Enter a display name.'], linkError: ['请检查平台和账号，或粘贴对应平台的完整链接。', 'Check the account or paste a link on the selected platform.'],
  duplicate: ['这个账号已经添加过了。', 'That account is already on the list.'],
  linksError: ['请至少添加一个社交账号或链接。', 'Add at least one account or link.'],
  changedElsewhere: ['主页已在别处修改，请刷新后再编辑。', 'This page was updated elsewhere. Reload before editing.'],
  saveError: ['保存失败，修改仍在。请稍后重试。', 'Could not save. Your edits are still here. Please try again.']
}

export function useProfileText() {
  const { locale } = useI18n()
  const cn = computed(() => locale.value.startsWith('zh'))
  const t = key => messages[key][cn.value ? 0 : 1]
  const title = service => cn.value ? service.zh : service.en
  return { t, title, cn }
}
