<template>
  <div class="board-style-switch" role="group" :aria-label="t('page.boardStyle')">
    <button
      v-for="item in options"
      :key="item.value"
      type="button"
      class="style-pill"
      :aria-pressed="boardStyle === item.value"
      :title="t(`page.boardStyles.${item.value}`)"
      :aria-label="t(`page.boardStyles.${item.value}`)"
      @click="boardStyle = item.value"
    >
      <svg v-if="item.value === 'borderless'" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
        <path d="M3 5.5h14" />
        <path d="M3 9.5h9.5M15 9.5h2" />
        <path d="M3 13h7.5M13 13h4" />
        <path d="M3 16.5h10M15.5 16.5h1.5" />
      </svg>
      <svg v-else viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="3.5" width="14" height="13" rx="2.5" />
        <path d="M3 8h14" />
        <path d="M6.5 11.5h7M6.5 14h4.5" />
      </svg>
      <span class="style-label">{{ t(`page.boardStyles.${item.value}Short`) }}</span>
    </button>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import { DEFAULT_BOARD_STYLE } from '@/utils/boardStyle'

const boardStyle = defineModel({ type: String, default: DEFAULT_BOARD_STYLE })
const { t } = useI18n()
const options = [
  { value: 'borderless' },
  { value: 'card' },
]
</script>

<style scoped>
.board-style-switch {
  display: inline-flex;
  align-items: center;
  height: 36px;
  padding: 2px;
  gap: 2px;
  border-radius: 8px;
  background: var(--hover);
  border: 1px solid var(--line);
  flex: none;
}
.style-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 30px;
  padding: 0 9px;
  border-radius: 6px;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--muted);
  white-space: nowrap;
  transition: background-color .15s var(--ease-out), color .15s var(--ease-out), box-shadow .15s var(--ease-out);
}
.style-pill:hover {
  color: var(--ink);
}
.style-pill[aria-pressed=true] {
  background: var(--panel);
  color: var(--ink);
  box-shadow: var(--shadow);
}
.style-pill svg {
  width: 15px;
  height: 15px;
  flex: none;
}
@media (max-width: 639px) {
  .style-pill {
    width: 30px;
    padding: 0;
  }
  .style-label {
    display: none;
  }
}
</style>
