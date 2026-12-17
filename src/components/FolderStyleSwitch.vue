<template>
  <Popover class="relative" v-slot="{ open }">
    <PopoverButton as="template">
      <button
        type="button"
        class="folder-style-trigger"
        :class="{ open }"
        :title="t('page.folderStyle')"
        :aria-label="t('page.folderStyle')"
      >
        <FolderGlyph :style="folderStyle" color="blue" class="trigger-glyph" />
        <ChevronDownIcon class="chevron" :class="{ rotated: open }" aria-hidden="true" />
      </button>
    </PopoverButton>
    <PopoverPanel v-slot="{ close }">
      <div class="style-menu" role="menu" :aria-label="t('page.folderStyle')">
        <p class="menu-title">{{ t('page.folderStyle') }}</p>
        <button
          v-for="item in FOLDER_STYLES"
          :key="item"
          type="button"
          role="menuitemradio"
          :aria-checked="folderStyle === item"
          :class="{ active: folderStyle === item }"
          @click="select(item, close)"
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
import { CheckIcon, ChevronDownIcon } from '@heroicons/vue/24/outline'
import { useI18n } from 'vue-i18n'
import { DEFAULT_FOLDER_STYLE, FOLDER_STYLES } from '@/utils/folderStyle'
import FolderGlyph from './FolderGlyph.vue'

const folderStyle = defineModel({ type: String, default: DEFAULT_FOLDER_STYLE })
const { t } = useI18n()

function select(style, close) {
  folderStyle.value = style
  close()
}
</script>

<style scoped>
.folder-style-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 36px;
  padding: 0 8px 0 9px;
  border-radius: 8px;
  background: var(--panel);
  border: 1px solid var(--line);
  color: var(--muted);
  box-shadow: var(--shadow);
  transition: background-color .15s var(--ease-out), border-color .15s var(--ease-out), color .15s var(--ease-out), transform .12s var(--ease-out);
}
.folder-style-trigger:hover,
.folder-style-trigger.open {
  background: var(--hover);
  color: var(--ink);
}
.folder-style-trigger:active {
  transform: scale(0.96);
}
.trigger-glyph {
  transform: scale(0.92);
}
.chevron {
  width: 12px;
  height: 12px;
  transition: transform .18s var(--ease-out);
}
.chevron.rotated {
  transform: rotate(180deg);
}
.style-menu {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  width: 214px;
  padding: 5px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--panel);
  box-shadow: var(--shadow-md);
  z-index: 16;
  animation: popoverIn .16s var(--ease-out);
}
.menu-title {
  font-size: 12px;
  color: var(--muted);
  padding: 6px 10px;
}
.style-menu button {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 7px 10px;
  font-size: 13.5px;
  border-radius: 7px;
  color: var(--ink);
  transition: background-color .12s var(--ease-out), color .12s var(--ease-out);
}
.style-menu button:hover {
  background: var(--hover);
}
.style-menu button.active {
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
@media (max-width: 767px) {
  .style-menu {
    right: -46px;
  }
}
</style>
