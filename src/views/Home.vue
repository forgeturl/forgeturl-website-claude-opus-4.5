<template>
  <div class="home">
    <SiteHeader v-model:login-target="loginTarget" />
    <main>
      <div class="hero">
        <div class="intro">
          <BookmarkOrbit />
          <RouterLink class="profile-teaser" :to="{ path: route.path, query: route.query, hash: '#profile' }">
            <AtSymbolIcon aria-hidden="true" />{{ t('pageTitles.profile') }}
            <span>{{ t('home.profile.teaser') }}</span><ChevronRightIcon aria-hidden="true" />
          </RouterLink>
          <h1>
            <span class="sr-only">{{ t('home.productType') }} </span>
            <span class="lead">{{ t('home.heading') }}</span>
            <em>{{ t('home.accent') }}<svg viewBox="0 0 290 16" preserveAspectRatio="none" aria-hidden="true">
              <path d="M2 13C73 -2 218 -4 287 10Q291 12 287 13C206 6 74 7 4 16Q0 16 2 13Z" />
            </svg></em>
          </h1>
          <p>{{ t('home.summary') }}</p>
          <div class="hero-actions">
            <RouterLink v-if="isLoggedIn" class="cta" to="/my">{{ t('home.goToMySpace') }} <ArrowRightIcon /></RouterLink>
            <button v-else class="cta" @click="loginTarget = '/my'">{{ t('home.getStarted') }} <ArrowRightIcon /></button>
            <button class="cta secondary" @click="demo.explore()"><CursorArrowRaysIcon /> {{ t('home.tryDemo') }}</button>
          </div>
        </div>
        <BookmarkDemo ref="demo" />
      </div>
      <HomeProfile @create="loginTarget = '/profile'" />
      <HomeInformation />
    </main>
    <SiteFooter />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ArrowRightIcon, AtSymbolIcon, ChevronRightIcon, CursorArrowRaysIcon } from '@heroicons/vue/24/outline'
import SiteHeader from '@/components/SiteHeader.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import BookmarkDemo from '@/components/BookmarkDemo.vue'
import BookmarkOrbit from '@/components/BookmarkOrbit.vue'
import HomeProfile from '@/components/HomeProfile.vue'
import HomeInformation from '@/components/HomeInformation.vue'

const { t } = useI18n()
const authStore = useAuthStore()
const isLoggedIn = computed(() => authStore.isLoggedIn)
const route = useRoute()
const loginTarget = ref('')
const demo = ref(null)
</script>

<style scoped>
.home { background: var(--canvas); --blue: var(--ink); --wash: #f4f4f5; --glow: #f4f4f5; }
:global(.dark .home) { --blue: var(--ink); --wash: #18181b; --glow: #18181b; }
.cta {
  display: inline-flex; align-items: center; justify-content: center; gap: 9px;
  border-radius: 10px; padding: 0 22px; min-height: 46px;
  font-size: 15px; font-weight: 560; color: var(--primary-fg);
  border: 1px solid var(--primary); background: var(--primary);
  box-shadow: var(--shadow);
  transition: transform .16s var(--ease-out), background-color .16s var(--ease-out), border-color .16s var(--ease-out), box-shadow .16s var(--ease-out);
}
.secondary { background: var(--panel); color: var(--ink); border-color: var(--line); box-shadow: var(--shadow); }
.cta:hover { background: var(--primary-hover); border-color: var(--primary-hover); transform: translateY(-1px); box-shadow: var(--shadow-md); }
.secondary:hover { background: var(--hover); border-color: color-mix(in srgb, var(--ink) 18%, var(--line)); color: var(--ink); }
.cta:active { transform: scale(0.98); }
.cta svg { width: 19px; stroke-width: 2; }
.hero { position: relative; isolation: isolate; overflow: clip; padding: 0 0 82px; }
.hero::before, .hero::after { content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none; }
.hero::before { background: radial-gradient(ellipse 63% 53% at 18% 61%, var(--wash), transparent), radial-gradient(ellipse 65% 50% at 87% 63%, var(--glow), transparent), linear-gradient(to bottom, transparent 0%,color-mix(in srgb,var(--wash) 40%,transparent) 58%,transparent 100%); }
.hero::after { background-image: radial-gradient(circle, color-mix(in srgb, var(--blue) 16%, transparent) .95px, transparent 1.15px); background-size: 19px 19px; mask-image: linear-gradient(transparent 2%, #000 47%, transparent 95%); }
.intro { position: relative; text-align: center; padding: 35px 16px 54px; }
.profile-teaser {
  display: inline-flex; align-items: center; gap: 6px; min-height: 33px; padding: 6px 10px 6px 12px;
  background: color-mix(in srgb, var(--tint) 60%, var(--panel)); border-radius: 99px;
  border: 1px solid color-mix(in srgb, var(--accent) 14%, transparent); color: var(--accent);
  font-size: 13px; font-weight: 620; line-height: 1.2; margin-bottom: 21px;
}
.profile-teaser svg { width: 17px; flex: none; stroke-width: 2; }
.profile-teaser span { border-left: 1px solid color-mix(in srgb, var(--accent) 25%, transparent); margin-left: 4px; padding-left: 10px; font-weight: 510; }
.profile-teaser svg:last-child { width: 14px; }
.profile-teaser:hover { background: var(--tint); }
@media (prefers-reduced-motion: no-preference) {
  .profile-teaser svg:last-child { transition: transform .18s; }
  .profile-teaser:hover svg:last-child { transform: translateX(3px); }
}
h1 { font-weight: 700; font-size: clamp(42px, 4.8vw, 70px); line-height: 1.12; letter-spacing: -.05em; text-wrap: balance; }
em { position: relative; display: inline-block; color: var(--blue); font-style: normal; margin-left: .21em; }
em svg { position: absolute; fill: currentColor; width: 98%; height: .21em; bottom: -.17em; left: 2%; opacity: .43; }
:lang(zh) h1, :lang(ja) h1 { font-size: clamp(42px, 4.5vw, 68px); font-weight: 700; letter-spacing: -.044em; line-height: 1.24; }
:lang(zh) em, :lang(ja) em { margin-left: -.18em; }
.intro p { max-width: 680px; width: 89%; margin: 24px auto 0; font-size: 18px; line-height: 1.6; color: var(--muted); text-wrap: balance; }
.hero-actions { display: flex; justify-content: center; flex-wrap: wrap; align-items: center; gap: 14px; margin-top: 30px; }
@media (min-width: 761px) {
  h1:not(:lang(en), :lang(zh)) { font-size: clamp(33px, 3.65vw,56px); max-width: 68%; margin-inline: auto; }
}
@media (max-width: 1050px) {
  .intro { padding: 26px 14px 46px; }
  .intro p { max-width: 60%; font-size: 17px; }
}
@media (max-width: 760px) {
  .hero { padding-bottom: 40px; }
  .intro { padding: 23px 15px 38px; }
  .profile-teaser { min-height: 31px; font-size: 12px; margin-bottom: 16px; padding: 5px 8px; gap: 4px; }
  .profile-teaser span { margin-left: 2px; padding-left: 6px; }
  h1 { font-size: clamp(32px, 7vw, 46px); }
  .lead, em { display: block; width: fit-content; margin-inline: auto; }
  :lang(zh) h1, :lang(ja) h1 { font-size: clamp(36px, 9.6vw, 49px); line-height: 1.22; }
  :lang(zh) em, :lang(ja) em { margin: 2px auto 0; }
  :lang(zh) .lead { padding-left: .85em; }
  .intro p { margin-top: 21px; width: auto; font-size: 15px; max-width: 366px; }
  .hero-actions { gap: 10px; margin-top: 22px; }
  .cta { min-height: 44px; padding: 0 16px; font-size: 14px; gap: 7px; }
}
@media (max-width: 490px) {
  .profile-teaser:not(:lang(zh)) span { display: none; }
  .cta { max-width: calc(50% - 6px); padding-inline: 13px; line-height: 1.2; }
  .cta svg { flex: none; width: 16px; }
}
@media (max-width: 370px) {
  .profile-teaser span { display: none; }
  .cta { padding-inline: 9px; font-size: 13px; }
}
@media (prefers-reduced-motion: reduce) { .cta { transition: none; transform: none; } }
</style>
