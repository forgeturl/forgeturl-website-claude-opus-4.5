<template>
  <div class="view-switch">
    <button v-for="item in views" :key="item.key" type="button" :aria-pressed="compact === item.compact"
      :title="t(item.key)" class="icon-control" @click="compact = item.compact">
      <component :is="item.icon" />
    </button>
  </div>
</template>

<script setup>
import { ListBulletIcon, Squares2X2Icon } from '@heroicons/vue/24/outline'
import { useI18n } from 'vue-i18n'

const compact = defineModel({ type: Boolean, required: true })
const { t } = useI18n()
const views = [
  { key: 'home.list', icon: ListBulletIcon, compact: false },
  { key: 'home.compact', icon: Squares2X2Icon, compact: true },
]
</script>

<style scoped>
.view-switch { display: inline-flex; align-items: center; padding: 3px; border: 1px solid var(--line); background: var(--panel); border-radius: 11px; }
button { border-radius: 7px; width: 36px; height: 34px; }
button[aria-pressed=true] { background: var(--tint); color: var(--accent); }
</style>
