<template>
  <div class="session-page">
    <header>
      <BrandLogo />
      <LanguageSwitcher class="ml-auto" />
      <ThemeButton />
    </header>
    <main aria-labelledby="signin-title">
      <LockClosedIcon class="size-7 mx-auto text-brand-600 dark:text-brand-300" aria-hidden="true" />
      <h1 id="signin-title">{{ t('auth.signInAgain') }}</h1>
      <p role="status">{{ t('auth.sessionExpired') }}</p>
      <LoginProviders :loading="loading" @login="signIn" />
      <p v-if="loading" role="status">{{ t('auth.redirecting') }}</p>
      <p v-if="failed" role="alert" class="text-red-600 dark:text-red-400">{{ t('auth.loginFailed') }}</p>
      <small>
        {{ t('auth.termsAgreement') }}
        <RouterLink :to="pageLink('/terms')">{{ t('auth.termsOfService') }}</RouterLink>
        {{ t('auth.and') }}
        <RouterLink :to="pageLink('/privacy')">{{ t('auth.privacyPolicy') }}</RouterLink>
      </small>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useLocale } from '@/composables/useLocale'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { LockClosedIcon } from '@heroicons/vue/24/outline'
import { useAuth } from '@/composables/useAuth'
import { STORAGE_KEYS } from '@/utils/config'
import { safeLoginRedirect } from '@/utils/loginRedirect'
import { sessionStorage } from '@/utils/storage'
import BrandLogo from './BrandLogo.vue'
import LanguageSwitcher from './LanguageSwitcher.vue'
import ThemeButton from './ThemeButton.vue'
import LoginProviders from './LoginProviders.vue'

const route = useRoute()
const { t } = useI18n()
const { pageLink } = useLocale()
const { startAuth } = useAuth()
const loading = ref(false)
const failed = ref(false)

const signIn = async provider => {
  if (loading.value) return
  loading.value = true
  failed.value = false
  sessionStorage.set(STORAGE_KEYS.LOGIN_REDIRECT, safeLoginRedirect(route.fullPath))
  try {
    await startAuth(provider)
  } catch {
    sessionStorage.remove(STORAGE_KEYS.LOGIN_REDIRECT)
    loading.value = false
    failed.value = true
  }
}
</script>

<style scoped>
.session-page { min-height: 100dvh; background: var(--panel); }
header { display: flex; align-items: center; gap: 4px; padding: 0 clamp(16px, 4vw, 48px); height: 60px; border-bottom: 1px solid var(--line); }
main { width: min(360px, 100% - 40px); margin: auto; padding: clamp(44px, 14vh, 150px) 0 44px; text-align: center; }
h1 { color: var(--ink); margin-top: 12px; font-size: 24px; font-weight: 650; letter-spacing: -.02em; }
p { margin: 10px 0 24px; font-size: 15px; line-height: 1.6; text-wrap: balance; }
p[role="status"], small { color: var(--muted); }
small { display: block; font-size: 12px; line-height: 1.7; margin-top: 20px; }
small a { text-decoration: underline; text-underline-offset: 3px; }
</style>
