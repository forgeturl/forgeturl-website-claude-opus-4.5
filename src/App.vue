<template>
  <div class="min-h-screen bg-[var(--canvas)] transition-colors duration-200">
    <router-view />
    <!-- ICP 备案信息 - 仅在 forgeturl.brightguo.com 域名下显示 -->
    <div v-if="showICP" class="fixed bottom-0 left-0 right-0 z-50 bg-white/90 dark:bg-slate-950/90 backdrop-blur-sm border-t border-gray-200/70 dark:border-slate-800/70 py-2 text-center">
      <a
        href="https://beian.miit.gov.cn/"
        target="_blank"
        rel="noopener noreferrer"
        class="text-xs text-gray-400 dark:text-slate-500 hover:text-brand-600 dark:hover:text-brand-400 transition-colors duration-200"
      >
        沪ICP备14029667号-4
      </a>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useTheme } from '@/composables/useTheme'

const { initTheme } = useTheme()

// 是否显示 ICP 备案信息
const showICP = ref(false)

onMounted(() => {
  // 初始化主题
  initTheme()
  // 检查域名是否为 forgeturl.brightguo.com
  showICP.value = window.location.hostname === 'forgeturl.brightguo.com'
})
</script>

<style>
/* 全局样式已在 main.css 中定义 */
</style>
