<template>
  <section id="profile" aria-labelledby="profile-heading" class="showcase">
    <div class="copy">
      <div class="eyebrow"><AtSymbolIcon />{{ t('pageTitles.profile') }}</div>
      <h2 id="profile-heading">{{ t('home.profile.heading') }}</h2>
      <p>{{ t('home.profile.summary') }}</p>
      <RouterLink v-if="auth.isLoggedIn" class="create" to="/profile">
        {{ t('home.profile.manage') }} <ArrowRightIcon />
      </RouterLink>
      <button v-else class="create" type="button" @click="$emit('create')">
        {{ t('home.profile.create') }} <ArrowRightIcon />
      </button>
      <small><LockClosedIcon />{{ t('home.profile.privacy') }}</small>
    </div>
    <div class="preview" :style="{ '--tone': themes[selected] }">
      <figure>
        <figcaption>
          <span class="dots" aria-hidden="true"></span>
          <span>forgeturl.com/<b>@miko</b></span>
          <span class="example">{{ t('home.profile.example') }}</span>
        </figcaption>
        <div class="portrait">
          <ProfileFlourish class="flourish" />
          <img src="/profile-example.svg" width="76" height="76" alt="" />
        </div>
        <strong class="name">Miko</strong>
        <ul>
          <li v-for="id in sampleLinks" :key="id">
            <span class="logo" :data-service="id" :style="{ background: platforms[id].color }" aria-hidden="true"></span>
            {{ isZh ? platforms[id].zh : platforms[id].en }}
            <Square2StackIcon v-if="id === 'wechat'" /><ArrowUpRightIcon v-else />
          </li>
        </ul>
      </figure>
      <div class="palette" role="group" aria-labelledby="profile-theme">
        <span id="profile-theme">{{ t('home.profile.tryColor') }}</span>
        <button v-for="(color, id) in themes" :key="id" type="button" :style="{ '--color': color }"
          :title="t('home.profile.colors.' + id)" :aria-label="t('home.profile.colors.' + id)"
          :aria-pressed="selected === id" @click="selected = id">
          <span><CheckIcon v-if="selected === id" /></span>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ArrowRightIcon, ArrowUpRightIcon, AtSymbolIcon, CheckIcon, LockClosedIcon, Square2StackIcon } from '@heroicons/vue/24/outline'
import { useLocale } from '@/composables/useLocale'
import { useAuthStore } from '@/stores/auth'
import ProfileFlourish from '@/profile/ProfileFlourish.vue'
import { platforms, themes } from '@/profile/platforms'

defineEmits(['create'])
const { t } = useI18n()
const { isZh } = useLocale()
const auth = useAuthStore()
const selected = ref('blue')
// This is a local illustration. Never load a real person's links or write to the profile editor.
const sampleLinks = computed(() => isZh.value ? ['wechat', 'xiaohongshu', 'github'] : ['instagram', 'youtube', 'github'])
</script>

<style scoped>
.showcase {
  width: min(1096px, 89%); margin: 0 auto 50px; padding: 66px min(2%, 28px) 70px;
  display: grid; grid-template-columns: minmax(0,1fr) 46%; align-items: center; gap: 5%;
  border-bottom: 1px solid var(--line);
}
.eyebrow, .create, small, .palette, li { display: flex; align-items: center; }
.eyebrow { gap: 7px; font-size: 15px; font-weight: 625; color: var(--accent); }
.eyebrow svg { width: 21px; stroke-width: 2; }
h2 { font-size: clamp(29px, 3vw, 40px); font-weight: 705; letter-spacing: -.04em; line-height: 1.22; text-wrap: balance; margin: 15px 0 18px; }
p { color: var(--muted); line-height: 1.8; font-size: 17px; max-width: 440px; text-wrap: balance; }
.create {
  display: inline-flex; gap: 10px; margin-top: 26px; min-height: 45px; padding: 0 19px; border-radius: 11px;
  background: var(--ink); color: var(--panel); font-size: 15px; font-weight: 600;
}
.create svg { width: 18px; stroke-width: 2; }
.create:hover { opacity: .86; }
small { align-items: baseline; gap: 6px; margin-top: 15px; color: var(--muted); font-size: 13px; }
small svg { width: 15px; flex: none; transform: translateY(2px); }
.preview { isolation: isolate; position: relative; min-width: 0; }
.preview::before {
  content: ""; position: absolute; inset: -10% -9%; z-index: -1;
  background: radial-gradient(circle, color-mix(in srgb, var(--tone) 22%, transparent) .9px, transparent 1px) center / 17px 17px,
    radial-gradient(ellipse, color-mix(in srgb, var(--tone) 21%, transparent), transparent 72%);
  mask-image: radial-gradient(ellipse, black 45%, transparent 73%);
}
figure {
  width: min(378px, 100%); margin: auto; border-radius: 21px; overflow: hidden;
  text-align: center; background: linear-gradient(170deg, color-mix(in srgb, var(--tone) 13%, var(--panel)), var(--canvas) 78%);
  border: 1px solid color-mix(in srgb, var(--tone) 15%, var(--line));
  box-shadow: 0 12px 36px color-mix(in srgb, var(--tone) 13%, transparent), 0 4px 10px #1b326609;
}
figcaption {
  display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; height: 40px;
  padding: 0 16px; background: var(--panel); color: var(--muted); border-bottom: 1px solid var(--line);
  font-size: 13px; letter-spacing: -.01em;
}
figcaption b { color: var(--ink); font-weight: 620; }
.example { justify-self: end; font-size: 11px; }
.dots { width: 6px; height: 6px; border-radius: 50%; box-shadow: 10px 0, 20px 0; background: currentColor; opacity: .32; }
.portrait { position: relative; display: grid; place-items: center; height: 104px; margin-top: 7px; }
.flourish { position: absolute; width: min(95%, 274px); color: var(--tone); }
.portrait img { z-index: 1; border-radius: 50%; border: 4px solid var(--panel); box-shadow: 0 4px 12px #20276f17; }
.name { font-size: 21px; font-weight: 690; letter-spacing: -.04em; line-height: 1.1; }
ul { display: grid; gap: 8px; margin: 16px 24px 23px; }
li { gap: 11px; padding: 9px 13px 9px 10px; border: 1px solid var(--line); border-radius: 12px; background: var(--panel); box-shadow: var(--shadow); font-size: 14px; font-weight: 595; }
/* CSS makes the sample logos available in prerendered HTML without loading the full platform picker. */
.logo { width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; }
.logo::before { content: ""; height: 18px; width: 18px; background: white; mask: center / contain no-repeat; }
[data-service="wechat"]::before { mask-image: url('simple-icons/icons/wechat.svg'); }
[data-service="xiaohongshu"]::before { mask-image: url('simple-icons/icons/xiaohongshu.svg'); }
[data-service="github"]::before { mask-image: url('simple-icons/icons/github.svg'); }
[data-service="instagram"]::before { mask-image: url('simple-icons/icons/instagram.svg'); }
[data-service="youtube"]::before { mask-image: url('simple-icons/icons/youtube.svg'); }
li > svg { margin-left: auto; width: 16px; color: var(--muted); }
.palette { justify-content: center; flex-wrap: wrap; margin-top: 14px; color: var(--muted); font-size: 13px; }
.palette > span { margin-right: 8px; }
.palette button { width: 35px; height: 38px; display: grid; place-items: center; }
.palette button span { width: 22px; height: 22px; border-radius: 50%; background: var(--color); display: grid; place-items: center; }
.palette [aria-pressed=true] span { box-shadow: 0 0 0 2px var(--panel), 0 0 0 3.5px var(--color); }
.palette svg { width: 14px; color: white; stroke-width: 3; }
@media (prefers-reduced-motion: no-preference) {
  .flourish { transition: color .24s; }
  .palette button span, .create svg { transition: transform .2s; }
  .palette button:hover span { transform: translateY(-2px); }
  .create:hover svg { transform: translateX(3px); }
}
@media (max-width: 900px) {
  .showcase { padding-inline: 0; }
  p { font-size: 16px; }
}
@media (max-width: 760px) {
  .showcase { grid-template-columns: 1fr; gap: 30px; max-width: 490px; margin-bottom: 20px; padding: 38px 0 39px; text-align: center; }
  .eyebrow, small { justify-content: center; }
  .eyebrow { font-size: 14px; }
  h2 { font-size: clamp(24px, 6.9vw, 31px); margin: 12px 0; }
  p { font-size: 15px; margin: auto; text-wrap: balance; }
  .create { margin-top: 18px; min-height: 43px; }
  small { margin-top: 12px; font-size: 12px; text-wrap: balance; }
  .preview::before { inset: -7% -5%; }
  .palette { margin-top: 10px; }
  ul { margin: 12px 16px 16px; }
  .portrait { height: 89px; }
  .portrait img { width: 68px; }
  .flourish { max-width: 236px; }
}
</style>
