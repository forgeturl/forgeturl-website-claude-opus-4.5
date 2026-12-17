<template>
  <span class="folder-glyph" :class="[`style-${style}`, `color-${color}`]" aria-hidden="true">
    <svg v-if="style === 'colorful'" viewBox="0 0 24 22" class="solid-folder">
      <path d="M1 5a3 3 0 013-3h5l3.2 3H20a3 3 0 013 3v9a3 3 0 01-3 3H4a3 3 0 01-3-3Z" />
      <path d="M4 7h16a3 3 0 013 3v7a3 3 0 01-3 3H4a3 3 0 01-3-3v-7a3 3 0 013-3" fill="white" fill-opacity=".24" />
    </svg>
    <FolderIcon v-else class="outline-folder" />
  </span>
</template>

<script setup>
import { FolderIcon } from '@heroicons/vue/24/outline'

defineProps({
  style: {
    type: String,
    default: 'colorful'
  },
  color: {
    type: String,
    default: 'blue'
  }
})
</script>

<style scoped>
.folder-glyph {
  --folder-color: #3676fc;
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  transition: opacity .15s var(--ease-out), transform .15s var(--ease-out), background-color .15s var(--ease-out), color .15s var(--ease-out);
}
.color-blue { --folder-color: #3676fc; }
.color-violet { --folder-color: #885bee; }
.color-amber { --folder-color: #ef9a17; }
.color-emerald { --folder-color: #10b981; }
.color-rose { --folder-color: #f43f5e; }
.color-cyan { --folder-color: #06b6d4; }

:global(.dark) .color-blue { --folder-color: #60a5fa; }
:global(.dark) .color-violet { --folder-color: #a78bfa; }
:global(.dark) .color-amber { --folder-color: #fbbf24; }
:global(.dark) .color-emerald { --folder-color: #34d399; }
:global(.dark) .color-rose { --folder-color: #fb7185; }
:global(.dark) .color-cyan { --folder-color: #22d3ee; }

.solid-folder {
  width: 20px;
  height: 19px;
  fill: var(--folder-color);
}
.outline-folder {
  width: 18px;
  height: 18px;
  stroke-width: 1.8;
}
.style-outline .outline-folder {
  color: var(--folder-color);
}
.style-soft {
  width: 24px;
  height: 24px;
  border-radius: 7px;
  background: color-mix(in srgb, var(--folder-color) 13%, transparent);
}
:global(.dark) .style-soft {
  background: color-mix(in srgb, var(--folder-color) 18%, transparent);
}
.style-soft .outline-folder {
  width: 15px;
  height: 15px;
  color: var(--folder-color);
}
.style-minimal .outline-folder {
  color: var(--muted);
}
</style>
