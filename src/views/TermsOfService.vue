<template>
  <PolicyDocument :title="t('footer.termsOfService')" :sections="isZh ? chinese : english" email="support@forgeturl.com" />
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import PolicyDocument from '@/components/PolicyDocument.vue'

const { t } = useI18n()
const { isZh } = useLocale()
const english = [
  {
    title: "1. Agreement to Terms",
    parts: [
      "Welcome to ForgetURL. These Terms of Service (\"Terms\") govern your access to and use of the ForgetURL website and services located at forgeturl.com (collectively, the \"Service\"). By accessing or using our Service, you agree to be bound by these Terms.",
      "If you do not agree to these Terms, you may not access or use the Service. We may modify these Terms at any time, and such modifications will be effective immediately upon posting. Your continued use of the Service following any modifications indicates your acceptance of the modified Terms."
    ]
  },
  {
    title: "2. Description of Service",
    parts: [
      "ForgetURL is a bookmark management service that allows users to save, organize, and share web links. The Service includes features such as bookmark collections, link sharing, cross-device synchronization, and search functionality. We reserve the right to modify, suspend, or discontinue any aspect of the Service at any time without notice."
    ]
  },
  {
    title: "3. User Accounts",
    parts: [
      {
        heading: "3.1 Account Creation"
      },
      "To access certain features of the Service, you must create an account using a third-party authentication provider (GitHub, Google, or WeChat). You agree to provide accurate and complete information and to keep this information up to date.",
      {
        heading: "3.2 Account Security"
      },
      "You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.",
      {
        heading: "3.3 Account Termination"
      },
      "We reserve the right to suspend or terminate your account at any time for any reason, including violation of these Terms. You may also delete your account at any time by contacting us."
    ]
  },
  {
    title: "4. User Content",
    parts: [
      {
        heading: "4.1 Your Content"
      },
      "You retain ownership of all bookmarks, collections, and other content you create or store using our Service (\"User Content\"). By using the Service, you grant us a limited license to host, store, and display your User Content solely for the purpose of providing the Service to you.",
      {
        heading: "4.2 Content Responsibility"
      },
      "You are solely responsible for your User Content. You represent and warrant that you have all necessary rights to the content you store and share, and that your User Content does not violate any third-party rights or applicable laws.",
      {
        heading: "4.3 Shared Content"
      },
      "When you create shareable links for your collections or pages, you acknowledge that anyone with access to those links can view the shared content. You are responsible for managing access to your shared content."
    ]
  },
  {
    title: "5. Acceptable Use",
    parts: [
      "You agree not to use the Service to:",
      [
        "Violate any applicable laws or regulations",
        "Infringe upon the intellectual property rights of others",
        "Store or share content that is illegal, harmful, threatening, abusive, harassing, defamatory, or otherwise objectionable",
        "Transmit viruses, malware, or other malicious code",
        "Attempt to gain unauthorized access to the Service or other users' accounts",
        "Interfere with or disrupt the Service or servers connected to the Service",
        "Use the Service for any commercial purpose without our written consent",
        "Scrape, crawl, or use automated means to access the Service without permission",
        "Impersonate any person or entity",
        "Collect or harvest personal information of other users"
      ]
    ]
  },
  {
    title: "6. Intellectual Property",
    parts: [
      "The Service and its original content (excluding User Content), features, and functionality are owned by ForgetURL and are protected by international copyright, trademark, patent, trade secret, and other intellectual property laws. Our trademarks and trade dress may not be used in connection with any product or service without our prior written consent."
    ]
  },
  {
    title: "7. Third-Party Links and Services",
    parts: [
      "The Service may contain links to third-party websites or services that are not owned or controlled by ForgetURL. We have no control over, and assume no responsibility for, the content, privacy policies, or practices of any third-party websites or services. You acknowledge and agree that we shall not be responsible or liable for any damage or loss caused by your use of any such third-party content, goods, or services."
    ]
  },
  {
    title: "8. Disclaimer of Warranties",
    parts: [
      "THE SERVICE IS PROVIDED ON AN \"AS IS\" AND \"AS AVAILABLE\" BASIS WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, NON-INFRINGEMENT, OR COURSE OF PERFORMANCE.",
      "We do not warrant that the Service will be uninterrupted, secure, or error-free, that defects will be corrected, or that the Service or servers are free of viruses or other harmful components."
    ]
  },
  {
    title: "9. Limitation of Liability",
    parts: [
      "TO THE MAXIMUM EXTENT PERMITTED BY LAW, IN NO EVENT SHALL FORGETURL, ITS DIRECTORS, EMPLOYEES, PARTNERS, AGENTS, SUPPLIERS, OR AFFILIATES BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING WITHOUT LIMITATION, LOSS OF PROFITS, DATA, USE, GOODWILL, OR OTHER INTANGIBLE LOSSES, RESULTING FROM YOUR ACCESS TO OR USE OF OR INABILITY TO ACCESS OR USE THE SERVICE."
    ]
  },
  {
    title: "10. Indemnification",
    parts: [
      "You agree to defend, indemnify, and hold harmless ForgetURL and its officers, directors, employees, and agents from and against any claims, damages, obligations, losses, liabilities, costs, or debt arising from your use of the Service, your User Content, or your violation of these Terms."
    ]
  },
  {
    title: "11. Governing Law",
    parts: [
      "These Terms shall be governed by and construed in accordance with the laws of the jurisdiction in which ForgetURL operates, without regard to its conflict of law provisions. Any disputes arising from these Terms or your use of the Service shall be resolved through binding arbitration or in the courts of that jurisdiction."
    ]
  },
  {
    title: "12. Severability",
    parts: [
      "If any provision of these Terms is held to be invalid or unenforceable, such provision shall be struck and the remaining provisions shall be enforced to the fullest extent under law."
    ]
  },
  {
    title: "13. Entire Agreement",
    parts: [
      "These Terms, together with our Privacy Policy, constitute the entire agreement between you and ForgetURL regarding your use of the Service and supersede all prior agreements and understandings."
    ]
  },
  {
    title: "14. Waiver",
    parts: [
      "Our failure to enforce any right or provision of these Terms will not be considered a waiver of those rights. The waiver of any such right or provision will be effective only if in writing and signed by a duly authorized representative of ForgetURL."
    ]
  },
  {
    title: "15. Contact Us",
    parts: [
      "If you have any questions about these Terms, please contact us at:"
    ]
  }
]

const chinese = [
  {
    title: "1. 同意条款",
    parts: [
      "欢迎使用 ForgetURL。本服务条款（以下简称“本条款”）适用于你访问和使用 forgeturl.com 网站及其服务（统称“本服务”）的行为。访问或使用本服务即表示你同意受本条款约束。",
      "如果你不同意本条款，请勿访问或使用本服务。我们可随时修改本条款，修改内容自发布时起立即生效。如你在修改后继续使用本服务，即表示你接受修改后的条款。"
    ]
  },
  {
    title: "2. 服务说明",
    parts: [
      "ForgetURL 提供书签管理服务，方便用户保存、整理和分享网页链接。功能包括书签合集、链接分享、跨设备同步和搜索。我们保留随时修改、暂停或终止本服务任何部分的权利，无需另行通知。"
    ]
  },
  {
    title: "3. 用户账号",
    parts: [
      {
        heading: "3.1 创建账号"
      },
      "使用部分功能需要通过第三方登录服务（GitHub、Google 或微信）创建账号。你同意提供准确、完整的信息，并及时更新。",
      {
        heading: "3.2 账号安全"
      },
      "你有责任妥善保管账号凭据，并对账号下的所有活动负责。如发现未经授权使用账号的情况，请立即通知我们。",
      {
        heading: "3.3 终止账号"
      },
      "我们保留随时因任何原因暂停或终止账号的权利，包括你违反本条款的情况。你也可以随时联系我们注销账号。"
    ]
  },
  {
    title: "4. 用户内容",
    parts: [
      {
        heading: "4.1 你的内容"
      },
      "你保留对通过本服务创建或存储的所有书签、合集和其他内容（以下简称“用户内容”）的所有权。使用本服务即表示你授予我们有限许可，仅为向你提供本服务而托管、存储和展示你的用户内容。",
      {
        heading: "4.2 内容责任"
      },
      "你对自己的用户内容承担全部责任。你声明并保证拥有存储和分享相关内容所需的一切权利，且用户内容不会侵犯第三方权利或违反适用法律。",
      {
        heading: "4.3 分享内容"
      },
      "为合集或页面创建分享链接时，你知悉任何可以访问这些链接的人都能查看分享的内容。你有责任管理分享内容的访问权限。"
    ]
  },
  {
    title: "5. 使用规范",
    parts: [
      "你同意不会利用本服务从事以下活动。",
      [
        "违反适用的法律法规",
        "侵犯他人的知识产权",
        "存储或分享违法、有害、威胁、辱骂、骚扰、诽谤或其他令人反感的内容",
        "传播病毒、恶意软件或其他恶意代码",
        "试图未经授权访问本服务或其他用户的账号",
        "干扰或破坏本服务及与其连接的服务器",
        "未经我们书面同意将本服务用于任何商业目的",
        "未经许可抓取、爬取或通过自动化方式访问本服务",
        "冒充任何个人或组织",
        "收集或批量获取其他用户的个人信息"
      ]
    ]
  },
  {
    title: "6. 知识产权",
    parts: [
      "本服务及其原创内容（用户内容除外）、特性和功能归 ForgetURL 所有，受国际版权、商标、专利、商业秘密及其他知识产权法律保护。未经我们事先书面同意，不得将我们的商标或商业外观用于任何产品或服务。"
    ]
  },
  {
    title: "7. 第三方链接和服务",
    parts: [
      "本服务可能包含指向第三方网站或服务的链接。ForgetURL 不拥有或控制这些网站或服务，也无法控制其内容、隐私政策或做法，并且不对此承担责任。你知悉并同意，我们不对因使用此类第三方内容、商品或服务造成的任何损害或损失负责。"
    ]
  },
  {
    title: "8. 免责声明",
    parts: [
      "本服务按“现状”和“可用状态”提供。我们不作任何明示或默示保证，包括但不限于对适销性、特定用途适用性、不侵权或履约惯例的默示保证。",
      "我们不保证本服务持续可用、安全或无错误，不保证缺陷一定会得到修复，也不保证本服务或服务器不含病毒或其他有害成分。"
    ]
  },
  {
    title: "9. 责任限制",
    parts: [
      "在法律允许的最大范围内，对于因你访问、使用或无法访问、使用本服务而产生的任何间接、附带、特殊、后果性或惩罚性损害，包括但不限于利润、数据、使用机会、商誉或其他无形损失，ForgetURL 及其董事、员工、合作伙伴、代理人、供应商和关联方在任何情况下均不承担责任。"
    ]
  },
  {
    title: "10. 赔偿",
    parts: [
      "对于因你使用本服务、你的用户内容或你违反本条款而产生的任何索赔、损害、义务、损失、责任、费用或债务，你同意为 ForgetURL 及其管理人员、董事、员工和代理人进行辩护、提供赔偿并使其免受损害。"
    ]
  },
  {
    title: "11. 适用法律",
    parts: [
      "本条款适用 ForgetURL 运营所在地的法律并依其解释，不考虑其法律冲突规则。因本条款或使用本服务产生的争议，应通过有约束力的仲裁或在该司法管辖区的法院解决。"
    ]
  },
  {
    title: "12. 条款的可分割性",
    parts: [
      "若本条款中的任何规定被认定为无效或无法执行，该规定将被剔除，其余规定仍应在法律允许的最大范围内执行。"
    ]
  },
  {
    title: "13. 完整协议",
    parts: [
      "本条款和我们的隐私政策共同构成你与 ForgetURL 就使用本服务达成的完整协议，并取代此前的所有协议和谅解。"
    ]
  },
  {
    title: "14. 权利放弃",
    parts: [
      "我们未行使本条款中的任何权利或未执行任何规定，并不表示我们放弃这些权利。只有经 ForgetURL 正式授权的代表以书面形式签署，放弃相关权利或规定才会生效。"
    ]
  },
  {
    title: "15. 联系我们",
    parts: [
      "如对本条款有疑问，请通过以下方式联系我们。"
    ]
  }
]
</script>
