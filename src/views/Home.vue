<template>
  <div class="home">
    <SiteHeader>
      <RouterLink v-if="isLoggedIn" class="nav-login" to="/my">{{ t('home.mySpace') }}</RouterLink>
      <Popover v-else class="relative login-entry">
        <PopoverButton class="nav-login">{{ t('home.signIn') }}</PopoverButton>
        <PopoverPanel class="login-menu">
          <LoginProviders :loading="loading" @login="handleLogin" />
          <p v-if="error" role="alert">{{ error }}</p>
          <p v-else-if="loading" role="status">{{ t('auth.redirecting') }}</p>
        </PopoverPanel>
      </Popover>
    </SiteHeader>

    <main>
      <div class="hero">
        <div class="intro">
          <div>
            <h1>
              <span class="sr-only">{{ t('home.productType') }}</span>
              <span class="headline">{{ t('home.heading') }} <em>{{ t('home.accent') }}</em></span>
            </h1>
            <p>{{ t('home.summary') }}</p>
          </div>
          <div class="hero-actions">
            <RouterLink v-if="isLoggedIn" class="cta" to="/my">{{ t('home.goToMySpace') }} <ArrowRightIcon /></RouterLink>
            <button v-else class="cta" @click="scrollToLogin">{{ t('home.getStarted') }} <ArrowRightIcon /></button>
            <button class="cta secondary" @click="demo.explore()">{{ t('home.tryDemo') }} <ArrowDownIcon /></button>
          </div>
        </div>
        <BookmarkDemo ref="demo" />
      </div>

      <section id="features" class="home-section">
        <h2>{{ t('features.title') }} ForgetURL</h2>
        <div class="feature-grid">
          <article v-for="[key, icon] in features" :key="key">
            <component :is="icon" class="feature-icon" />
            <h3>{{ t('features.' + key) }}</h3>
            <p>{{ t('features.' + key + 'Desc') }}</p>
          </article>
        </div>
      </section>

      <section id="login" ref="loginSection" class="home-section start" tabindex="-1">
        <div>
          <h2>{{ t('steps.title') }}</h2>
          <ol>
            <li v-for="n in 3" :key="n">
              <span>{{ n }}</span>
              <div><h3>{{ t('steps.step' + n + 'Title') }}</h3><p>{{ t('steps.step' + n + 'Desc') }}</p></div>
            </li>
          </ol>
        </div>
        <div class="sign-in">
          <template v-if="isLoggedIn">
            <h2>{{ t('auth.welcomeBack') }}</h2>
            <RouterLink to="/my" class="cta">{{ t('home.goToMySpace') }} <ArrowRightIcon /></RouterLink>
          </template>
          <template v-else>
            <h2>{{ t('auth.getStarted') }}</h2>
            <p v-if="userCount !== null">{{ userCount.toLocaleString() }} {{ t('home.usersJoined') }}</p>
            <p v-else>{{ t('auth.chooseLogin') }}</p>
            <LoginProviders :loading="loading" @login="handleLogin" />
            <p v-if="loading" role="status">{{ t('auth.redirecting') }}</p>
            <small>
              {{ t('auth.termsAgreement') }}
              <RouterLink to="/terms">{{ t('auth.termsOfService') }}</RouterLink>
              {{ t('auth.and') }}
              <RouterLink to="/privacy">{{ t('auth.privacyPolicy') }}</RouterLink>
            </small>
          </template>
          <p v-if="error" role="alert">{{ error }}</p>
        </div>
      </section>
      <HomeInformation />
    </main>
    <SiteFooter />
  </div>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAuth } from '@/composables/useAuth'
import { useRoute } from 'vue-router'
import { safeLoginRedirect } from '@/utils/loginRedirect'
import { avmLoginRequest } from '@/utils/avmLogin'
import { useAuthStore } from '@/stores/auth'
import { getUserCount } from '@/api/auth'
import { sessionStorage } from '@/utils/storage'
import { isWechatLoginDomain, STORAGE_KEYS } from '@/utils/config'
import HomeInformation from '@/components/HomeInformation.vue'

import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'
import { ArrowDownIcon, ArrowRightIcon, ArrowDownTrayIcon, DevicePhoneMobileIcon, FolderOpenIcon, MagnifyingGlassIcon, MoonIcon, ShareIcon } from '@heroicons/vue/24/outline'
import SiteHeader from '@/components/SiteHeader.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import LoginProviders from '@/components/LoginProviders.vue'
import BookmarkDemo from '@/components/BookmarkDemo.vue'

const { startAuth } = useAuth()
const route = useRoute()
const { t } = useI18n()
const authStore = useAuthStore()

const loading = ref(false)
const error = ref('')
const loginSection = ref(null)
const userCount = ref(null)

// Check if user is logged in
const isLoggedIn = computed(() => authStore.isLoggedIn)

// Fetch user count asynchronously
const fetchUserCount = async () => {
  try {
    const data = await getUserCount(5000)
    if (data && data.count !== undefined) {
      userCount.value = data.count
    }
  } catch (err) {
    // Silently fail - don't show user count if request fails or times out
    console.debug('Failed to fetch user count:', err.message)
  }
}

const demo = ref(null)
const features = [
  ['smartCollections', FolderOpenIcon], ['instantSearch', MagnifyingGlassIcon],
  ['oneClickSharing', ShareIcon], ['browserImport', ArrowDownTrayIcon],
  ['crossDeviceSync', DevicePhoneMobileIcon], ['darkMode', MoonIcon],
]
const scrollToLogin = () => {
  loginSection.value?.focus({ preventScroll: true })
  loginSection.value?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}

const handleLogin = async (provider) => {
  loading.value = true
  error.value = ''

  try {
    if (route.query.redirect) sessionStorage.set(STORAGE_KEYS.LOGIN_REDIRECT, safeLoginRedirect(route.query.redirect))
    await startAuth(provider)
  } catch (err) {
    console.error('Login error:', err)
    error.value = err.message || t('auth.loginFailed')
    loading.value = false
  }
}

onMounted(() => {
  fetchUserCount()
  if (route.hash === '#login' || route.query.redirect) scrollToLogin()

  const urlParams = new URLSearchParams(window.location.search)
  try {
    const relay = avmLoginRequest(window.location.search, window.location.origin)
    if (relay) {
      // Google and WeChat return to different origins. Store relay state only
      // after reaching the origin that will receive this provider's callback.
      if (window.location.origin !== relay.relayOrigin) {
        window.location.replace(relay.relayUrl)
        return
      }
      sessionStorage.set(STORAGE_KEYS.AVM_LOGIN, true)
      sessionStorage.set(STORAGE_KEYS.AVM_PROVIDER, relay.provider)
      sessionStorage.set(STORAGE_KEYS.AVM_REDIRECT_URI, relay.redirectUri)
      handleLogin(relay.provider)
      return
    }
  } catch (err) {
    error.value = err.message || t('auth.loginFailed')
    return
  }

  if (urlParams.get('wechat_login') === 'true' && isWechatLoginDomain()) {
    handleLogin('wechat')
  }
})
</script>

<style scoped>
.home { background: var(--panel); }
:deep(.nav-login), .cta {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px; border-radius: 8px; padding: 0 18px; min-height: 42px;
  color: #fff; font-size: 15px; font-weight: 550; background: var(--primary); transition: background .15s;
}
:deep(.nav-login) { padding: 0 16px; font-size: 14px; min-height: 35px; background: var(--ink); color: var(--panel); }
:deep(.nav-login):hover { opacity: .84; }
.cta:hover { background: var(--primary-hover); }
.cta svg { width: 16px; stroke-width: 2; }
.secondary { background: transparent; color: var(--muted); padding: 0 9px; font-weight: 500; }
.secondary:hover { background: var(--hover); color: var(--ink); }
:deep(.login-menu), .sign-in { background: var(--panel); border: 1px solid var(--line); border-radius: 14px; }
:deep(.login-menu) { position: absolute; top: calc(100% + 12px); right: 0; width: min(296px, 80vw); padding: 14px; box-shadow: 0 8px 32px #1419231a; }
.hero, .home-section { width: min(1060px, 90%); margin: auto; }
.intro { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: clamp(48px, 6vw, 90px) 0 40px; }
.headline { display: block; font-size: clamp(35px, 3.65vw, 52px); font-weight: 700; letter-spacing: -.052em; line-height: 1.16; text-wrap: balance; }
.headline em { font-style: normal; }
:lang(zh) .headline, :lang(ja) .headline { letter-spacing: -.032em; word-spacing: -.22em; font-size: clamp(32px, 3.2vw, 46px); }
.intro p { color: var(--muted); font-size: 17px; max-width: 600px; line-height: 1.6; margin-top: 14px; text-wrap: pretty; }
.hero-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; flex: none; }
.home-section { padding: 68px 0; }
.home-section h2 { font-size: 26px; font-weight: 650; letter-spacing: -.03em; }
.home-section h3 { font-size: 16px; font-weight: 600; margin-bottom: 5px; }
.home-section p, small { color: var(--muted); line-height: 1.65; }
.home-section p { font-size: 14px; }
.feature-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 36px 42px; margin-top: 32px; }
article { position: relative; padding-left: 34px; }
.feature-icon { color: var(--muted); width: 21px; height: 21px; position: absolute; top: 1px; left: 0; }
.start { display: grid; grid-template-columns: 1fr 42%; gap: 7%; align-items: center; padding: 44px; border-radius: 16px; background: var(--canvas); }
.start:focus { outline: none; }
li { margin-top: 22px; display: flex; gap: 14px; }
li span { display: grid; place-items: center; width: 26px; height: 26px; font-size: 13px; flex: none; border-radius: 50%; color: var(--muted); border: 1px solid var(--line); background: var(--panel); }
.sign-in { padding: 26px; text-align: center; }
.sign-in h2 { text-align: center; font-size: 22px; margin-bottom: 8px; }
.sign-in .providers, .sign-in .cta { margin-top: 20px; }
small { display: block; margin-top: 16px; }
small a { color: var(--accent); text-decoration: underline; }
p[role=alert] { color: #d64444; margin-top: 12px; }
@media (max-width: 980px) {
  .start { padding: 32px; gap: 24px; grid-template-columns: 1fr 1fr; }
  .feature-grid { grid-template-columns: 1fr 1fr; }
  .intro { align-items: flex-start; flex-direction: column; gap: 20px; }
}
@media (max-width: 760px) {
  .hero, .home-section { width: calc(100% - 36px); }
  .intro { padding: 36px 0 26px; gap: 18px; }
  .headline, :lang(zh) .headline, :lang(ja) .headline { font-size: clamp(29px, 7.2vw, 40px); }
  .intro p { margin-top: 10px; font-size: 15px; }
  .cta { font-size: 14px; min-height: 40px; padding: 0 14px; }
  :deep(.nav-login) { font-size: 13px; min-height: 34px; padding: 0 12px; }
  :deep(.login-menu) { right: -30px; }
  .home-section { padding: 48px 0; }
  .feature-grid { gap: 24px; }
  .start { grid-template-columns: 1fr; padding: 26px 18px; }
  .sign-in { grid-row: 1; padding: 24px 16px; }
}
@media (max-width: 580px) {
  .feature-grid { grid-template-columns: 1fr; margin-top: 26px; }
  :deep(.nav-login) { max-width: 82px; line-height: 1.15; text-align: center; }
}
@media (max-width: 375px) {
  :deep(.nav-login) { max-width: 70px; font-size: 12px; padding: 3px 6px; overflow-wrap: anywhere; }
  :deep(.header-actions .icon-control) { width: 32px; }
  :deep(.header-actions .icon-control > span) { min-width: auto; }
  :deep(.brand-logo) { font-size: 16px; }
}
</style>
