<template>
  <div class="profile-surface visitor" :style="{ '--tone': themes[profile?.theme] || themes.blue }">
    <header>
      <BrandLogo />
      <ThemeButton />
      <ProfileShare v-if="profile" :handle="profile.handle" />
    </header>
    <main>
      <ProfileCard v-if="profile" :profile="profile" />
      <section v-else class="notice" role="status">
        <AtSymbolIcon v-if="status !== 'loading'" class="size-11 mx-auto mb-5 text-[var(--accent)]" />
        <h1>{{ t(status) }}</h1>
        <p v-if="status === 'missing'">{{ t('missingInfo') }}</p>
        <button v-if="status === 'failed'" class="btn btn-primary mt-5" @click="refresh++">{{ t('retry') }}</button>
      </section>
    </main>
    <footer v-if="status !== 'loading'">
      <RouterLink to="/profile"><img src="/favicon.svg" alt="" width="17" height="17" />{{ t('create') }}<ChevronRightIcon class="size-3.5" /></RouterLink>
    </footer>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { AtSymbolIcon, ChevronRightIcon } from '@heroicons/vue/24/outline'
import BrandLogo from '@/components/BrandLogo.vue'
import ThemeButton from '@/components/ThemeButton.vue'
import ProfileCard from '@/profile/ProfileCard.vue'
import ProfileShare from '@/profile/ProfileShare.vue'
import { readPublicProfile } from '@/profile/api'
import { themes, validHandle } from '@/profile/platforms'
import { useProfileText } from '@/profile/text'
import '@/profile/surface.css'

const route = useRoute()
const { t } = useProfileText()
const profile = ref(null)
const status = ref('loading')
const refresh = ref(0)
watch([() => route.params.handle, refresh], async ([value], _, onCleanup) => {
  const controller = new AbortController()
  onCleanup(() => controller.abort())
  profile.value = null
  const handle = String(value || '').toLowerCase()
  if (!validHandle(handle)) { status.value = 'missing'; return }
  status.value = 'loading'
  try {
    const data = await readPublicProfile(handle, controller.signal)
    if (controller.signal.aborted) return
    profile.value = data
    document.title = data.name + ' (@' + data.handle + ') · ForgetURL'
    status.value = 'profile'
  } catch (err) {
    if (!controller.signal.aborted) status.value = err.response?.status === 404 ? 'missing' : 'failed'
  }
}, { immediate: true })
</script>

<style scoped>
.visitor { min-height: 100vh; min-height: 100dvh; padding-bottom: max(42px, env(safe-area-inset-bottom)); }
header { display: flex; gap: 12px; align-items: center; max-width: 1160px; margin: auto; padding: 24px 32px; }
header .brand-logo { margin-right: auto; }
main { margin-top: clamp(8px, 2.8vh, 40px); }
.notice { margin: 18vh auto 0; padding: 0 24px; max-width: 450px; text-align: center; }
.notice h1 { font-size: 22px; font-weight: 650; }
.notice p { color: var(--muted); margin-top: 10px; font-size: 15px; }
footer { text-align: center; margin-top: 36px; }
footer a { display: inline-flex; align-items: center; gap: 6px; color: var(--muted); font-size: 14px; font-weight: 500; padding: 9px 12px; border-radius: 14px; }
footer a:hover { color: var(--accent); }
@media (max-width:600px) {
  header { padding: 16px 18px; gap: 5px; }
  main { margin-top: 5px; }
  footer { margin-top: 24px; }
}
</style>
