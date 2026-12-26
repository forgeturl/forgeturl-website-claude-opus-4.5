<template>
  <Popover class="relative" v-slot="{ open }">
    <PopoverButton as="template">
      <button
        type="button"
        class="view-menu-trigger"
        :class="{ open }"
        :title="t('page.viewOptions')"
        :aria-label="t('page.viewOptions')"
      >
        <AdjustmentsHorizontalIcon class="trigger-icon" aria-hidden="true" />
        <span class="trigger-label">{{ t('page.viewOptions') }}</span>
        <ChevronDownIcon class="chevron" :class="{ rotated: open }" aria-hidden="true" />
      </button>
    </PopoverButton>
    <PopoverPanel v-slot="{ close }">
      <div class="view-menu-panel" role="menu" :aria-label="t('page.viewOptions')">
        <p class="menu-title">{{ t('page.density') }}</p>
        <div class="density-row" role="group" :aria-label="t('page.density')">
          <button
            v-for="item in densityOptions"
            :key="item.key"
            type="button"
            class="density-pill"
            :aria-pressed="compact === item.compact"
            @click="compact = item.compact"
          >
            <component :is="item.icon" class="density-icon" aria-hidden="true" />
            <span>{{ t(item.key) }}</span>
          </button>
        </div>

        <div class="menu-divider" aria-hidden="true"></div>

        <p class="menu-title">{{ t('page.folderStyle') }}</p>
        <button
          v-for="item in FOLDER_STYLES"
          :key="item"
          type="button"
          class="folder-option"
          role="menuitemradio"
          :aria-checked="folderStyle === item"
          :class="{ active: folderStyle === item }"
          @click="folderStyle = item; close()"
        >
          <span class="preview-strip" aria-hidden="true">
            <FolderGlyph :style="item" color="blue" />
            <FolderGlyph :style="item" color="violet" />
            <FolderGlyph :style="item" color="amber" />
          </span>
          <span class="style-label">{{ t(`page.folderStyles.${item}`) }}</span>
          <CheckIcon v-if="folderStyle === item" class="check-icon" aria-hidden="true" />
        </button>
      </div>
    </PopoverPanel>
  </Popover>
</template>

<script setup>
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'
import { AdjustmentsHorizontalIcon, CheckIcon, ChevronDownIcon, ListBulletIcon, Squares2X2Icon } from '@heroicons/vue/24/outline'
import { useI18n } from 'vue-i18n'
import { DEFAULT_FOLDER_STYLE, FOLDER_STYLES } from '@/utils/folderStyle'
import FolderGlyph from './FolderGlyph.vue'

const compact = defineModel('compact', { type: Boolean, required: true })
const folderStyle = defineModel('folderStyle', { type: String, default: DEFAULT_FOLDER_STYLE })
const { t } = useI18n()

const densityOptions = [
  { key: 'home.list', icon: ListBulletIcon, compact: false },
  { key: 'home.compact', icon: Squares2X2Icon, compact: true },
]
</script>

<style scoped>
.view-menu-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 36px;
  padding: 0 10px;
  border-radius: 8px;
  background: var(--panel);
  border: 1px solid var(--line);
  color: var(--muted);
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  box-shadow: var(--shadow);
  transition: background-color .15s var(--ease-out), border-color .15s var(--ease-out), color .15s var(--ease-out), transform .12s var(--ease-out);
}
.view-menu-trigger:hover,
.view-menu-trigger.open {
  background: var(--hover);
  color: var(--ink);
}
.view-menu-trigger:active {
  transform: scale(0.97);
}
.trigger-icon {
  width: 16px;
  height: 16px;
  flex: none;
}
.chevron {
  width: 12px;
  height: 12px;
  flex: none;
  transition: transform .18s var(--ease-out);
}
.chevron.rotated {
  transform: rotate(180deg);
}
.view-menu-panel {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  width: 224px;
  padding: 6px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--panel);
  box-shadow: var(--shadow-md);
  z-index: 26;
  animation: popoverIn .16s var(--ease-out);
}
.menu-title {
  font-size: 12px;
  color: var(--muted);
  padding: 4px 8px 6px;
}
.density-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 3px;
  padding: 3px;
  border-radius: 8px;
  background: var(--hover);
  border: 1px solid var(--line);
}
.density-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 28px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--muted);
  transition: background-color .14s var(--ease-out), color .14s var(--ease-out), box-shadow .14s var(--ease-out);
}
.density-pill:hover {
  color: var(--ink);
}
.density-pill[aria-pressed=true] {
  background: var(--panel);
  color: var(--ink);
  box-shadow: var(--shadow);
}
.density-icon {
  width: 14px;
  height: 14px;
  flex: none;
}
.menu-divider {
  height: 1px;
  background: var(--line);
  margin: 8px 2px 6px;
}
.folder-option {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 7px 8px;
  font-size: 13px;
  border-radius: 7px;
  color: var(--ink);
  transition: background-color .12s var(--ease-out), color .12s var(--ease-out);
}
.folder-option:hover {
  background: var(--hover);
}
.folder-option.active {
  background: var(--tint);
  color: var(--accent);
  font-weight: 550;
}
.preview-strip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  flex: none;
}
.preview-strip :deep(.folder-glyph) {
  width: 16px;
  height: 16px;
}
.preview-strip :deep(.style-soft) {
  width: 18px;
  height: 18px;
  border-radius: 5px;
}
.preview-strip :deep(.solid-folder) {
  width: 15px;
  height: 14px;
}
.preview-strip :deep(.outline-folder) {
  width: 14px;
  height: 14px;
}
.preview-strip :deep(.style-soft .outline-folder) {
  width: 12px;
  height: 12px;
}
.style-label {
  flex: 1;
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.check-icon {
  width: 15px;
  height: 15px;
  flex: none;
  color: var(--accent);
}
@media (max-width: 519px) {
  .view-menu-trigger {
    padding: 0 8px;
  }
  .trigger-label {
    display: none;
  }
}
</style>
