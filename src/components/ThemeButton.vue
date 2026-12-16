<template>
  <button type="button" class="icon-control" @click="toggleTheme" :title="isDark ? t('theme.switchToLight') : t('theme.switchToDark')">
    <Transition name="theme-icon" mode="out-in">
      <SunIcon v-if="isDark" key="sun" />
      <MoonIcon v-else key="moon" />
    </Transition>
  </button>
</template>

<script setup>
import { MoonIcon, SunIcon } from '@heroicons/vue/24/outline'
import { useI18n } from 'vue-i18n'
import { useTheme } from '@/composables/useTheme'

const { isDark, toggleTheme } = useTheme()
const { t } = useI18n()
</script>

<style scoped>
.theme-icon-enter-active, .theme-icon-leave-active { transition: opacity .14s var(--ease-out), transform .16s var(--ease-out); }
.theme-icon-enter-from { opacity: 0; transform: rotate(-35deg) scale(0.75); }
.theme-icon-leave-to { opacity: 0; transform: rotate(35deg) scale(0.75); }
</style>
