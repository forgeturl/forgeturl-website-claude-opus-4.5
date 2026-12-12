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
          <h1>
            <span class="product-type">{{ t('home.productType') }}</span>
            <span class="headline">{{ t('home.heading') }} <em>{{ t('home.accent') }}</em></span>
          </h1>
          <p>{{ t('home.summary') }}</p>
          <div class="hero-actions">
            <RouterLink v-if="isLoggedIn" class="cta" to="/my">{{ t('home.goToMySpace') }} <ArrowRightIcon /></RouterLink>
            <button v-else class="cta" @click="scrollToLogin">{{ t('home.getStarted') }} <ArrowRightIcon /></button>
            <button class="cta secondary" @click="demo.explore()">{{ t('home.tryDemo') }}</button>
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
import { ArrowRightIcon, ArrowDownTrayIcon, DevicePhoneMobileIcon, FolderOpenIcon, MagnifyingGlassIcon, MoonIcon, ShareIcon } from '@heroicons/vue/24/outline'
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
.home { background: var(--canvas); }
:deep(.nav-login), .cta {
  display: inline-flex; align-items: center; justify-content: center; gap: 12px; border-radius: 11px; padding: 0 25px; min-height: 50px;
  color: #fff; font-size: 16px; font-weight: 600; background: #076550; box-shadow: 0 4px 10px #0a453124;
  transition: background .16s, transform .16s, box-shadow .16s;
}
:deep(.nav-login) { padding: 0 20px; min-height: 38px; font-size: 14px; border-radius: 9px; box-shadow: none; }
.cta svg { width: 19px; stroke-width: 2; }
.secondary { background: #ffffffdb; color: var(--ink); box-shadow: inset 0 0 0 1px #183b3129, 0 2px 6px #183b3110; }
.dark :deep(.nav-login), .dark .cta { background: var(--accent); color: #082d25; }
.dark .secondary { color: var(--ink); background: #173333ed; box-shadow: inset 0 0 0 1px #ffffff38; }
:deep(.nav-login):hover, .cta:hover { transform: translateY(-2px); box-shadow: 0 5px 16px #0a453139; }
:deep(.login-menu), .sign-in { background: var(--panel); border: 1px solid var(--line); border-radius: 20px; box-shadow: var(--shadow); }
:deep(.login-menu) { position: absolute; top: calc(100% + 12px); right: 0; width: min(296px, 80vw); padding: 14px; border-radius: 16px; box-shadow: 0 10px 45px #112e2330; }
.hero { position: relative; isolation: isolate; }
.intro { text-align: center; padding: clamp(40px, 4vw, 75px) 20px clamp(88px, 9vw, 160px); position: relative; }
.intro::before {
  content: ''; position: absolute; inset: 0 0 -124px; z-index: -1;
  background: var(--landscape) center bottom / 100% 100% no-repeat, var(--mist);
}
.product-type { font-size: 14px; font-weight: 650; letter-spacing: .1em; color: var(--accent); display: inline-flex; gap: 14px; align-items: center; }
.product-type::before, .product-type::after { content: ''; width: 28px; height: 1px; background: currentColor; opacity: .45; }
.headline { display: block; font-weight: 760; font-size: clamp(40px, 5.3vw, 88px); letter-spacing: -.042em; word-spacing: .02em; margin-top: 14px; line-height: 1.14; text-wrap: balance; }
:lang(zh) .headline, :lang(ja) .headline { font-size: clamp(38px, 4.6vw, 76px); letter-spacing: -.035em; word-spacing: -.22em; }
:lang(es) .headline, :lang(fr) .headline { font-size: clamp(36px, 4.3vw, 70px); }
.headline em { font-style: normal; color: var(--accent); }
.intro p { color: #445d54; font-size: clamp(16px, 1.35vw, 20px); max-width: min(62%, 690px); margin: 18px auto 0; line-height: 1.65; text-wrap: balance; }
.dark .intro p { color: #c6ded6; }
.hero-actions { display: flex; flex-wrap: wrap; gap: 14px; justify-content: center; margin-top: 27px; }
.home-section { width: min(1080px, 90%); margin: 0 auto; padding: 100px 0; }
.home-section h2 { font-size: clamp(27px, 3vw, 38px); font-weight: 700; letter-spacing: -.035em; text-align: center; line-height: 1.25; }
.home-section h3 { font-size: 18px; font-weight: 650; margin: 0 0 6px; }
.home-section p, small { color: var(--muted); line-height: 1.7; }
.feature-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 40px 56px; margin-top: 48px; }
.feature-icon { color: var(--accent); width: 27px; height: 27px; margin-bottom: 16px; }
.start { display: grid; grid-template-columns: 1fr 40%; gap: 8%; align-items: center; padding: 60px; border-radius: 24px; background: var(--tint); }
.start:focus { outline: none; }
.start h2 { text-align: left; }
li { margin-top: 26px; display: flex; gap: 18px; }
li span { display: grid; place-items: center; width: 32px; height: 32px; flex: none; border-radius: 50%; color: var(--accent); background: var(--panel); font-weight: 600; }
.sign-in { padding: 32px; text-align: center; }
.sign-in h2 { text-align: center; font-size: 26px; margin-bottom: 8px; }
.sign-in .providers, .sign-in .cta { margin-top: 22px; }
small { display: block; margin-top: 18px; }
small a { color: var(--accent); text-decoration: underline; }
p[role=alert] { color: #d64444; margin-top: 12px; }
@media (max-width: 980px) {
  .intro { padding-bottom: 90px; }
  .intro::before { background-size: 100% auto; bottom: -72px; }
  .start { padding: 32px; gap: 24px; grid-template-columns: 1fr 1fr; }
  .feature-grid { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 760px) {
  .intro { padding: 38px 14px clamp(110px, 22vw, 160px); }
  .headline, :lang(zh) .headline, :lang(ja) .headline { font-size: clamp(34px, 8vw, 54px); }
  .headline em { display: block; }
  .intro::before { bottom: -34px; background-size: 100% auto; }
  .product-type { font-size: 12px; }
  .intro p { max-width: 94%; margin-top: 14px; font-size: 16px; }
  .hero-actions { margin-top: 20px; gap: 10px; }
  .cta { font-size: 15px; min-height: 45px; padding: 0 18px; gap: 7px; }
  :deep(.nav-login) { font-size: 13px; min-height: 34px; padding: 0 10px; }
  :deep(.login-menu) { right: -30px; }
  .home-section { padding: 64px 0; }
  .feature-grid { gap: 26px; }
  .start { grid-template-columns: 1fr; padding: 26px 18px; }
  .sign-in { padding: 24px 16px; }
}
@media (max-width: 580px) {
  .intro { padding-bottom: 130px; }
  .intro::before { background-size: 100% 200px; }
  .headline, :lang(zh) .headline { font-size: clamp(36px, 10.7vw, 48px); }
  .feature-grid { grid-template-columns: 1fr; margin-top: 36px; }
  article { padding-left: 44px; position: relative; }
  .feature-icon { position: absolute; left: 0; width: 24px; }
}
@media (max-width: 480px) { :deep(.nav-login) { max-width: 82px; line-height: 1.15; text-align: center; } }
@media (max-width: 375px) {
  :deep(.nav-login) { max-width: 70px; font-size: 12px; padding: 3px 6px; overflow-wrap: anywhere; }
  :deep(.header-actions .icon-control) { width: 32px; }
  :deep(.header-actions .icon-control > span) { min-width: auto; }
  :deep(.brand-logo) { font-size: 16px; }
}
</style>
