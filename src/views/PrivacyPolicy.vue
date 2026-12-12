<template>
  <PolicyDocument :title="t('footer.privacyPolicy')" :sections="isZh ? chinese : english" email="privacy@forgeturl.com" />
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import PolicyDocument from '@/components/PolicyDocument.vue'

const { t } = useI18n()
const { isZh } = useLocale()
const english = [
  {
    title: "1. Introduction",
    parts: [
      "Welcome to ForgetURL (\"we,\" \"our,\" or \"us\"). We are committed to protecting your privacy and personal information. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our bookmark management service at forgeturl.com (the \"Service\").",
      "By using our Service, you agree to the collection and use of information in accordance with this Privacy Policy."
    ]
  },
  {
    title: "2. Information We Collect",
    parts: [
      {
        heading: "2.1 Information You Provide"
      },
      [
        "Account information from third-party authentication providers (GitHub, Google, WeChat), including your name, email address, and profile picture",
        "Bookmarks and links you save to your collections",
        "Collection names, descriptions, and organization preferences",
        "Any other information you choose to provide"
      ],
      {
        heading: "2.2 Information Collected Automatically"
      },
      [
        "Device information (browser type, operating system)",
        "Usage data (pages visited, features used, time spent)",
        "IP address and approximate location",
        "Cookies and similar tracking technologies"
      ]
    ]
  },
  {
    title: "3. How We Use Your Information",
    parts: [
      "We use the information we collect to:",
      [
        "Provide, maintain, and improve our Service",
        "Create and manage your account",
        "Sync your bookmarks across devices",
        "Process and respond to your requests and inquiries",
        "Send you technical notices and security alerts",
        "Analyze usage patterns to enhance user experience",
        "Detect, prevent, and address technical issues and security threats",
        "Comply with legal obligations"
      ]
    ]
  },
  {
    title: "4. Information Sharing and Disclosure",
    parts: [
      "We do not sell, trade, or rent your personal information to third parties. We may share your information only in the following circumstances:",
      [
        "With your consent: When you explicitly agree to share information",
        "Service providers: With trusted third-party services that help us operate our Service (e.g., cloud hosting, analytics)",
        "Legal requirements: When required by law, court order, or governmental authority",
        "Protection of rights: To protect our rights, privacy, safety, or property, and that of our users",
        "Shared pages: When you create shareable links, the content you choose to share will be accessible to anyone with the link"
      ]
    ]
  },
  {
    title: "5. Data Security",
    parts: [
      "We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. These measures include encryption, secure servers, and regular security assessments. However, no method of transmission over the Internet or electronic storage is 100% secure, and we cannot guarantee absolute security."
    ]
  },
  {
    title: "6. Data Retention",
    parts: [
      "We retain your personal information for as long as your account is active or as needed to provide you services. If you wish to delete your account, please contact us, and we will delete your personal information within a reasonable timeframe, except as required by law or for legitimate business purposes."
    ]
  },
  {
    title: "7. Your Rights and Choices",
    parts: [
      "Depending on your location, you may have the following rights:",
      [
        "Access, correct, or delete your personal information",
        "Export your data in a portable format",
        "Opt out of certain data collection or processing",
        "Withdraw consent where processing is based on consent",
        "Lodge a complaint with a data protection authority"
      ]
    ]
  },
  {
    title: "8. Third-Party Authentication",
    parts: [
      "We use third-party authentication services (GitHub, Google, WeChat) to allow you to sign in to our Service. When you authenticate through these services, we receive limited profile information as permitted by your privacy settings with those providers. We encourage you to review the privacy policies of these third-party services."
    ]
  },
  {
    title: "9. Cookies and Tracking Technologies",
    parts: [
      "We use cookies and similar technologies to enhance your experience, analyze usage, and provide personalized content. You can control cookie preferences through your browser settings. Note that disabling certain cookies may affect the functionality of our Service."
    ]
  },
  {
    title: "10. Children's Privacy",
    parts: [
      "Our Service is not intended for children under the age of 13. We do not knowingly collect personal information from children under 13. If you are a parent or guardian and believe your child has provided us with personal information, please contact us, and we will take steps to delete such information."
    ]
  },
  {
    title: "11. International Data Transfers",
    parts: [
      "Your information may be transferred to and processed in countries other than your country of residence. These countries may have different data protection laws. By using our Service, you consent to the transfer of your information to these countries."
    ]
  },
  {
    title: "12. Changes to This Privacy Policy",
    parts: [
      "We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the \"Last updated\" date. We encourage you to review this Privacy Policy periodically for any changes."
    ]
  },
  {
    title: "13. Contact Us",
    parts: [
      "If you have any questions about this Privacy Policy or our data practices, please contact us at:"
    ]
  }
]

const chinese = [
  {
    title: "1. 简介",
    parts: [
      "欢迎使用 ForgetURL（以下简称“我们”）。我们重视你的隐私和个人信息。本隐私政策说明，当你使用 forgeturl.com 提供的书签管理服务（以下简称“本服务”）时，我们如何收集、使用、披露和保护你的信息。",
      "使用本服务即表示你同意我们按照本隐私政策收集和使用信息。"
    ]
  },
  {
    title: "2. 我们收集的信息",
    parts: [
      {
        heading: "2.1 你提供的信息"
      },
      [
        "来自第三方登录服务（GitHub、Google、微信）的账号信息，包括姓名、电子邮箱和头像",
        "你保存到合集中的书签和链接",
        "合集名称、描述和整理偏好",
        "你主动提供的其他信息"
      ],
      {
        heading: "2.2 自动收集的信息"
      },
      [
        "设备信息，如浏览器类型和操作系统",
        "使用数据，如访问的页面、使用的功能和停留时间",
        "IP 地址和大致位置",
        "Cookie 和类似跟踪技术收集的信息"
      ]
    ]
  },
  {
    title: "3. 我们如何使用信息",
    parts: [
      "我们将收集的信息用于以下目的。",
      [
        "提供、维护和改进本服务",
        "创建和管理你的账号",
        "在不同设备之间同步你的书签",
        "处理并回复你的请求和咨询",
        "发送技术通知和安全提醒",
        "分析使用习惯，改善用户体验",
        "发现、预防和处理技术问题与安全威胁",
        "履行法律义务"
      ]
    ]
  },
  {
    title: "4. 信息共享与披露",
    parts: [
      "我们不会向第三方出售、交易或出租你的个人信息。我们只会在以下情形下共享信息。",
      [
        "你明确同意共享相关信息。",
        "我们与协助运营本服务的可信第三方服务商共享必要信息，例如云托管和分析服务商。",
        "法律、法院命令或政府机关要求我们提供信息。",
        "我们需要保护自身或用户的权利、隐私、安全或财产。",
        "你创建分享链接后，任何持有该链接的人都可以访问你选择分享的内容。"
      ]
    ]
  },
  {
    title: "5. 数据安全",
    parts: [
      "我们采取适当的技术和管理措施，防止他人未经授权访问、更改、披露或破坏你的个人信息。这些措施包括加密、安全服务器和定期安全评估。互联网传输和电子存储都存在风险，我们无法保证绝对安全。"
    ]
  },
  {
    title: "6. 数据保留",
    parts: [
      "在你的账号处于活跃状态期间，或在向你提供服务所需的时间内，我们会保留你的个人信息。如需注销账号，请联系我们。除法律要求或正当业务需要保留的信息外，我们将在合理的时间内删除你的个人信息。"
    ]
  },
  {
    title: "7. 你的权利和选择",
    parts: [
      "根据你所在地区的规定，你可能享有以下权利。",
      [
        "访问、更正或删除个人信息",
        "以便于迁移的格式导出数据",
        "选择不参与某些数据收集或处理活动",
        "在我们基于你的同意处理信息时撤回同意",
        "向数据保护主管部门投诉"
      ]
    ]
  },
  {
    title: "8. 第三方登录",
    parts: [
      "你可以通过 GitHub、Google 或微信登录本服务。使用第三方登录时，我们只会获取你在对方平台的隐私设置所允许的有限个人资料。建议你阅读这些第三方服务的隐私政策。"
    ]
  },
  {
    title: "9. Cookie 和跟踪技术",
    parts: [
      "我们使用 Cookie 和类似技术来改善体验、分析使用情况并提供个性化内容。你可以在浏览器设置中管理 Cookie。禁用某些 Cookie 可能会影响本服务的功能。"
    ]
  },
  {
    title: "10. 儿童隐私",
    parts: [
      "本服务不面向未满 13 周岁的儿童。我们不会在知情的情况下收集未满 13 周岁儿童的个人信息。如果你是家长或监护人，并认为孩子向我们提供了个人信息，请联系我们，我们将采取措施删除相关信息。"
    ]
  },
  {
    title: "11. 跨境数据传输",
    parts: [
      "你的信息可能会传输到居住国以外的国家并在那里处理。当地的数据保护法律可能与你居住国的法律不同。使用本服务即表示你同意我们将你的信息传输至这些国家。"
    ]
  },
  {
    title: "12. 隐私政策的变更",
    parts: [
      "我们可能会不时更新本隐私政策。如有变更，我们会在此页面发布新版本并更新“最后更新”日期，以此通知你。建议你定期查阅本政策，了解相关变化。"
    ]
  },
  {
    title: "13. 联系我们",
    parts: [
      "如果你对本隐私政策或我们的数据处理方式有疑问，请通过以下方式联系我们。"
    ]
  }
]
</script>
