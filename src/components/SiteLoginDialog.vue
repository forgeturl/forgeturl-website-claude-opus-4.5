<template>
  <Dialog v-if="loginTarget" :open="true" class="fixed inset-0 z-50" @close="loginTarget = ''">
    <div class="fixed inset-0 bg-slate-950/30 backdrop-blur-sm" aria-hidden="true"></div>
    <div class="fixed inset-0 overflow-y-auto">
      <div class="flex min-h-full items-center justify-center p-4">
        <DialogPanel id="login" class="sign-in">
          <button type="button" class="icon-control absolute top-3 right-3" :aria-label="t('modal.close')" @click="loginTarget = ''"><XMarkIcon /></button>
          <img src="/favicon.svg" width="40" height="40" alt="" class="mx-auto">
          <DialogTitle as="h2">{{ t('auth.getStarted') }}</DialogTitle>
          <p>{{ t('auth.chooseLogin') }}</p>
          <LoginProviders :loading="loading" @login="handleLogin" />
          <p v-if="loading" role="status">{{ t('auth.redirecting') }}</p>
          <p v-if="error" role="alert">{{ error }}</p>
          <small>
            {{ t('auth.termsAgreement') }}
            <RouterLink @click="loginTarget = ''" :to="pageLink('/terms')">{{ t('auth.termsOfService') }}</RouterLink>
            {{ t('auth.and') }}
            <RouterLink @click="loginTarget = ''" :to="pageLink('/privacy')">{{ t('auth.privacyPolicy') }}</RouterLink>
          </small>
        </DialogPanel>
      </div>
    </div>
  </Dialog>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useLocale } from '@/composables/useLocale'
import { useAuth } from '@/composables/useAuth'
import { useRoute } from 'vue-router'
import { safeLoginRedirect } from '@/utils/loginRedirect'
import { avmLoginRequest } from '@/utils/avmLogin'
import { useAuthStore } from '@/stores/auth'
import { sessionStorage } from '@/utils/storage'
import { isWechatLoginDomain, STORAGE_KEYS } from '@/utils/config'
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/vue'
import { XMarkIcon } from '@heroicons/vue/24/outline'
import LoginProviders from './LoginProviders.vue'

// An empty target closes the dialog without changing the current URL or the next sign-in.
const loginTarget = defineModel({ type: String, required: true })
const { startAuth } = useAuth()
const route = useRoute()
const { t } = useI18n()
const { pageLink } = useLocale()
const authStore = useAuthStore()
const loading = ref(false)
const error = ref('')

const handleLogin = async (provider) => {
  loading.value = true
  error.value = ''

  try {
    const target = loginTarget.value || route.query.redirect
    if (target) sessionStorage.set(STORAGE_KEYS.LOGIN_REDIRECT, safeLoginRedirect(target))
    await startAuth(provider)
  } catch (err) {
    console.error('Login error:', err)
    loginTarget.value ||= safeLoginRedirect(route.query.redirect)
    error.value = err.message || t('auth.loginFailed')
    loading.value = false
  }
}

// Only the home routes accept automatic login handoffs.
onMounted(() => {
  if (route.path !== '/' && route.path !== '/zh/') return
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
    loginTarget.value ||= safeLoginRedirect(route.query.redirect)
    error.value = err.message || t('auth.loginFailed')
    return
  }

  if (urlParams.get('wechat_login') === 'true' && isWechatLoginDomain()) {
    handleLogin('wechat')
    return
  }
  if (!authStore.isLoggedIn && (route.hash === '#login' || route.query.redirect)) loginTarget.value ||= safeLoginRedirect(route.query.redirect)
})
</script>

<style scoped>
.sign-in { position: relative; background: var(--panel); border-radius: 21px; box-shadow: 0 22px 80px #14204622; width: min(398px, 100%); padding: 33px 28px 28px; text-align: center; }
.sign-in h2 { font-size: 23px; line-height: 1.3; font-weight: 670; letter-spacing: -.035em; margin: 13px auto 8px; }
.sign-in p, .sign-in small { display: block; color: var(--muted); font-size: 14px; text-wrap: balance; }
.sign-in .providers, .sign-in small { margin-top: 23px; }
.sign-in small { font-size: 12px; line-height: 1.7; }
.sign-in small a { text-decoration: underline; text-underline-offset: 3px; }
p[role="alert"] { margin-top: 14px; color: #dc3a49; }
</style>
