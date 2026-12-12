/**
 * 路由配置
 */
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { storage } from '@/utils/storage'
import { STORAGE_KEYS, MAIN_DOMAIN, isWechatLoginDomain } from '@/utils/config'
import i18n from '@/i18n'
import { safeLoginRedirect } from '@/utils/loginRedirect'
import { sessionStorage } from '@/utils/storage'
import { watch } from 'vue'
import { localizedPage, SUPPORTED_LOCALES } from '@/i18n/locale'
import { guidePages } from '@/seo/guides'
import { applySeo, publicLocale } from '@/seo/site.js'

// 路由配置
const routes = [
    ...Object.values(guidePages).map(guide => ({
        path: guide.path,
        component: () => import('@/views/Guide.vue'),
        props: { guide }
    })),
    {
        path: '/zh/',
        name: 'HomeZh',
        component: () => import('@/views/Home.vue'),
        meta: { titleKey: 'pageTitles.home' }
    },
    {
        path: '/',
        name: 'Home',
        component: () => import('@/views/Home.vue'),
        meta: { titleKey: 'pageTitles.home' }
    },
    {
        path: '/profile',
        name: 'EditProfile',
        component: () => import('@/views/EditProfile.vue'),
        meta: { requiresAuth: true, titleKey: 'pageTitles.profile' }
    },
    {
        path: '/@:handle',
        name: 'PublicProfile',
        component: () => import('@/views/PublicProfile.vue'),
        meta: { titleKey: 'pageTitles.profile' }
    },
    {
        path: '/my',
        name: 'MySpace',
        component: () => import('@/views/MySpace.vue'),
        meta: { requiresAuth: true, titleKey: 'pageTitles.mySpace' }
    },
    {
        path: '/login',
        name: 'Login',
        redirect: '/'
    },
    {
        path: '/auth/callback/:provider',
        name: 'AuthCallback',
        component: () => import('@/views/AuthCallback.vue'),
        meta: { titleKey: 'pageTitles.signingIn' }
    },
    {
        path: '/page/:pageId',
        name: 'PageDetail',
        component: () => import('@/views/PageDetail.vue'),
        meta: { requiresAuth: true, titleKey: 'pageTitles.pageDetail' }
    },
    {
        path: '/share/:pageId',
        name: 'SharePage',
        component: () => import('@/views/SharePage.vue'),
        meta: { titleKey: 'pageTitles.sharedPage' }
    },
    // Vue Router treats aliases as the same location, so switching language
    // needs distinct route records even when both paths share a component.
    ...[
        { path: '/privacy', name: 'PrivacyPolicy', component: () => import('@/views/PrivacyPolicy.vue'), meta: { titleKey: 'pageTitles.privacyPolicy' } },
        { path: '/terms', name: 'TermsOfService', component: () => import('@/views/TermsOfService.vue'), meta: { titleKey: 'pageTitles.termsOfService' } },
        { path: '/changelog', name: 'Changelog', component: () => import('@/views/Changelog.vue'), meta: { titleKey: 'pageTitles.changelog' } }
    ].flatMap(route => [route, { ...route, path: '/zh' + route.path, name: route.name + 'Zh' }]),
    {
        path: '/:pathMatch(.*)*',
        name: 'NotFound',
        component: () => import('@/views/NotFound.vue')
    }
]

// 创建路由实例
const router = createRouter({
    history: createWebHistory(),
    scrollBehavior(to, from, saved) {
        if (saved) return saved
        if (to.hash === '#guides' || to.hash === '#demo') return { el: to.hash, top: 84 }
        if (to.hash === '#profile' && (to.path === '/' || to.path === '/zh/')) {
            const animate = from.path === to.path && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
            return { el: to.hash, top: 72, behavior: animate ? 'smooth' : 'instant' }
        }
        if ((to.path !== from.path || from.hash === '#guides' || from.hash === '#profile') && !to.hash && !to.query.redirect) return { top: 0 }
    },
    routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
    // 处理微信跨域登录回传的token
    // 当用户在 forgeturl.brightguo.com 完成微信登录后，会被重定向回
    // forgeturl.com/?wechat_token=xxx&wechat_user=base64(userInfo)
    if (to.query.wechat_token && to.query.wechat_user) {
        try {
            const token = decodeURIComponent(to.query.wechat_token)
            const userInfo = JSON.parse(decodeURIComponent(atob(decodeURIComponent(to.query.wechat_user))))

            // 保存到localStorage
            storage.set(STORAGE_KEYS.TOKEN, token)
            storage.set(STORAGE_KEYS.USER_INFO, userInfo)

            // 保存到auth store
            const authStore = useAuthStore()
            authStore.login(userInfo, token)

            // 跳转到我的空间，清除URL中的敏感参数
            sessionStorage.remove(STORAGE_KEYS.LOGIN_REDIRECT)
            // Vue Router ignores the query and hash embedded in a path field.
            const { path, query, hash } = router.resolve(safeLoginRedirect(to.query.redirect))
            next({ path, query, hash, replace: true })
            return
        } catch (err) {
            console.error('Failed to process wechat login token:', err)
            // 解析失败，清除参数继续正常流程
            next({ path: '/', replace: true })
            return
        }
    }

    // Resolve the language before loading a view. Keep authentication handoffs
    // on their original URL, including the complete return path and parameters.
    const published = publicLocale(to.path)
    const requested = SUPPORTED_LOCALES.includes(to.query.lang) ? to.query.lang : null
    if (published && !isLoginHandoff(to)) {
        const usePreference = published === 'en' && (!from.matched.length || to.path === '/')
        const code = requested || (usePreference ? i18n.global.locale.value : published)
        const target = localizedPage(to.path, code, to.query, to.hash)
        if (to.path !== target.path || (target.query.lang && target.query.lang !== to.query.lang)) {
            if (requested === 'en') target.query.lang = requested
            next({ ...target, replace: true })
            return
        }
    }

    // 微信登录域名(forgeturl.brightguo.com)仅用于微信OAuth中转，
    // 需要认证的路由直接跳转回主站(forgeturl.com)
    if (to.meta.requiresAuth && isWechatLoginDomain()) {
        window.location.href = `${MAIN_DOMAIN}${to.fullPath}`
        return
    }

    // 检查是否需要登录
    if (to.meta.requiresAuth) {
        const authStore = useAuthStore()

        if (!authStore.isLoggedIn) {
            next({
                path: '/',
                query: { redirect: to.fullPath }
            })
            return
        }
    }

    next()
})

function isLoginHandoff(to) {
    return to.path === '/' && ['redirect', 'wechat_login', 'avm_login', 'wechat_token', 'wechat_user'].some(key => key in to.query)
}

router.afterEach((to, from, failure) => {
    if (failure) return
    const published = publicLocale(to.path)
    if (published && !isLoginHandoff(to)) {
        i18n.global.locale.value = SUPPORTED_LOCALES.includes(to.query.lang) ? to.query.lang : published
    }
    updateRouteSeo(to)
})

function updateRouteSeo(to) {
    applySeo(to.path, i18n.global.locale.value)
    if (publicLocale(to.path) !== i18n.global.locale.value && to.meta.titleKey) {
        document.title = `${i18n.global.t(to.meta.titleKey)} - ForgetURL`
    }
}

watch(i18n.global.locale, () => updateRouteSeo(router.currentRoute.value))

export default router
