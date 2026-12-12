<template>
  <button type="button" class="icon-control" @click="toggleTheme" :title="isDark ? t('theme.switchToLight') : t('theme.switchToDark')">
    <SunIcon v-if="isDark" />
    <MoonIcon v-else />
  </button>
</template>

<script setup>
import { MoonIcon, SunIcon } from '@heroicons/vue/24/outline'
import { useI18n } from 'vue-i18n'
import { useTheme } from '@/composables/useTheme'

const { isDark, toggleTheme } = useTheme()
const { t } = useI18n()
</script>
