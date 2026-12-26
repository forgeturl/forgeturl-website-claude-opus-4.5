<template>
  <div class="view-switch" :data-compact="compact ? 'true' : 'false'">
    <span class="thumb" aria-hidden="true"></span>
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
.view-switch {
  position: relative;
  display: inline-grid;
  grid-template-columns: repeat(2, 32px);
  align-items: center;
  height: 36px;
  padding: 2px;
  gap: 2px;
  border-radius: 8px;
  background: var(--hover);
  border: 1px solid var(--line);
  flex: none;
}
.thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 32px;
  height: 30px;
  border-radius: 6px;
  background: var(--panel);
  box-shadow: var(--shadow);
  transition: transform .2s var(--ease-out);
  pointer-events: none;
}
.view-switch[data-compact='true'] .thumb { transform: translateX(34px); }
button { position: relative; z-index: 1; border-radius: 6px; width: 32px; height: 30px; background: transparent !important; }
button svg { width: 17px; height: 17px; }
button[aria-pressed=true] { color: var(--ink); }
</style>
