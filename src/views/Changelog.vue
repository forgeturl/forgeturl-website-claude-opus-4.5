<template>
  <div>
    <SiteHeader />
    <main class="px-4 py-10 md:py-16">
      <div class="max-w-4xl mx-auto">
        <!-- Header -->
        <div class="text-center mb-12">
          <h1 class="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-slate-100 mb-4">
            {{ t('nav.changelog') }}
          </h1>
        </div>

        <article class="mb-6 rounded-2xl border border-brand-100 bg-brand-50 px-6 py-5 dark:border-brand-900 dark:bg-brand-900/20">
          <time datetime="2026-12-12" class="text-sm font-semibold text-brand-700 dark:text-brand-300">2026-12-12</time>
          <h2 class="mt-3 text-xl font-semibold">Faster bookmark navigation</h2>
          <p class="mt-2 leading-relaxed text-gray-600 dark:text-slate-300">
            The streamlined workspace keeps search in reach while you scroll. Press / to search, use the arrow keys
            to choose a bookmark, then press Enter to open it. Switch to compact view to see more links at once.
          </p>
        </article>

        <!-- Update Notice -->
        <div class="mb-6 rounded-2xl border border-brand-100 dark:border-brand-900/60 bg-brand-50 dark:bg-brand-900/20 shadow-sm dark:shadow-black/20 overflow-hidden">
          <div class="px-6 py-5">
            <div class="flex items-center gap-2 mb-2">
              <span class="px-2.5 py-1 text-xs font-semibold tracking-wide uppercase rounded-full bg-brand-100 dark:bg-brand-900/50 text-brand-700 dark:text-brand-300">Update</span>
              <span class="text-xs text-brand-600 dark:text-brand-400 font-medium">2026-03-26</span>
            </div>
            <h2 class="text-xl font-bold text-gray-900 dark:text-slate-100 mb-1">
              Multilingual support is now available
            </h2>
            <p class="text-sm text-gray-600 dark:text-slate-300">
              ForgetURL now supports English, Simplified Chinese, Traditional Chinese, Japanese, French, German, Spanish, and Portuguese.
            </p>
          </div>
        </div>

        <!-- Changelog Entries -->
        <div class="space-y-6">
          <!-- Version 0.1.3 -->
          <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg dark:shadow-black/30 border border-gray-100 dark:border-slate-700 overflow-hidden">
            <div class="px-6 py-4 bg-gray-50 dark:bg-slate-900/40 border-b border-gray-100 dark:border-slate-700">
              <div class="flex items-center justify-between">
                <h2 class="text-xl font-bold text-gray-900 dark:text-slate-100">v0.1.3</h2>
                <span class="px-3 py-1 text-sm font-medium bg-brand-100 dark:bg-brand-900/50 text-brand-600 dark:text-brand-400 rounded-full">
                  2026-03-26
                </span>
              </div>
            </div>
            <div class="p-6">
              <ul class="text-gray-600 dark:text-slate-300 space-y-2">
                <li class="flex items-start gap-2">
                  <span class="text-green-500 mt-0.5">+</span>
                  Added multilingual interface support across the app
                </li>
                <li class="flex items-start gap-2">
                  <span class="text-green-500 mt-0.5">+</span>
                  Added language switching for English, Chinese, Japanese, French, German, Spanish, and Portuguese
                </li>
                <li class="flex items-start gap-2">
                  <span class="text-blue-500 mt-0.5">~</span>
                  Standardized changelog updates in English
                </li>
              </ul>
            </div>
          </div>

          <!-- Version 0.1.2 -->
          <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg dark:shadow-black/30 border border-gray-100 dark:border-slate-700 overflow-hidden">
            <div class="px-6 py-4 bg-gray-50 dark:bg-slate-900/40 border-b border-gray-100 dark:border-slate-700">
              <div class="flex items-center justify-between">
                <h2 class="text-xl font-bold text-gray-900 dark:text-slate-100">v0.1.2</h2>
                <span class="px-3 py-1 text-sm font-medium bg-brand-100 dark:bg-brand-900/50 text-brand-600 dark:text-brand-400 rounded-full">
                  2026-03-09
                </span>
              </div>
            </div>
            <div class="p-6">
              <ul class="text-gray-600 dark:text-slate-300 space-y-2">
                <li class="flex items-start gap-2">
                  <span class="text-green-500 mt-0.5">+</span>
                  Added WeChat QR code sign-in support
                </li>
              </ul>
            </div>
          </div>

          <!-- Version 0.1.1 -->
          <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg dark:shadow-black/30 border border-gray-100 dark:border-slate-700 overflow-hidden">
            <div class="px-6 py-4 bg-gray-50 dark:bg-slate-900/40 border-b border-gray-100 dark:border-slate-700">
              <div class="flex items-center justify-between">
                <h2 class="text-xl font-bold text-gray-900 dark:text-slate-100">v0.1.1</h2>
                <span class="px-3 py-1 text-sm font-medium bg-brand-100 dark:bg-brand-900/50 text-brand-600 dark:text-brand-400 rounded-full">
                  2026-01-16
                </span>
              </div>
            </div>
            <div class="p-6">
              <ul class="text-gray-600 dark:text-slate-300 space-y-2">
                <li class="flex items-start gap-2">
                  <span class="text-green-500 mt-0.5">+</span>
                  Navigation bar with Changelog, Feedback, GitHub links
                </li>
                <li class="flex items-start gap-2">
                  <span class="text-green-500 mt-0.5">+</span>
                  Changelog page
                </li>
                <li class="flex items-start gap-2">
                  <span class="text-blue-500 mt-0.5">~</span>
                  Simplified footer layout
                </li>
              </ul>
            </div>
          </div>

          <!-- Version 0.1.0 -->
          <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-lg dark:shadow-black/30 border border-gray-100 dark:border-slate-700 overflow-hidden">
            <div class="px-6 py-4 bg-gray-50 dark:bg-slate-900/40 border-b border-gray-100 dark:border-slate-700">
              <div class="flex items-center justify-between">
                <h2 class="text-xl font-bold text-gray-900 dark:text-slate-100">v0.1.0</h2>
                <span class="px-3 py-1 text-sm font-medium bg-brand-100 dark:bg-brand-900/50 text-brand-600 dark:text-brand-400 rounded-full">
                  2026-01-01
                </span>
              </div>
            </div>
            <div class="p-6">
              <ul class="text-gray-600 dark:text-slate-300 space-y-2">
                <li class="flex items-start gap-2">
                  <span class="text-green-500 mt-0.5">+</span>
                  OAuth authentication (Google, GitHub)
                </li>
                <li class="flex items-start gap-2">
                  <span class="text-green-500 mt-0.5">+</span>
                  Bookmark management with pages and collections
                </li>
                <li class="flex items-start gap-2">
                  <span class="text-green-500 mt-0.5">+</span>
                  Permission-based sharing
                </li>
                <li class="flex items-start gap-2">
                  <span class="text-green-500 mt-0.5">+</span>
                  Dark mode and responsive design
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </main>
    <SiteFooter />
  </div>
</template>

<script setup>
import SiteHeader from '@/components/SiteHeader.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
</script>
