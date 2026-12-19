<script setup lang="ts">
import { computed, ref } from 'vue'
import { useLanguage } from '../composables/useLanguage'

defineProps<{ src: string; alt: string }>()
const { currentLanguage } = useLanguage()
const zh = computed(() => currentLanguage.value === 'zh')
const viewer = ref<HTMLDialogElement>()
const zoom = ref(false)
</script>

<template>
  <div class="capture">
    <button
      type="button"
      class="open-capture"
      aria-haspopup="dialog"
      :aria-label="`${zh ? '放大查看' : 'Enlarge'}: ${alt}`"
      @click="viewer?.showModal()"
    >
      <img :src="src" :alt="alt" loading="lazy" />
      <svg aria-hidden="true" viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.7">
        <path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>
      </svg>
    </button>
    <dialog ref="viewer" :aria-label="alt" @close="zoom = false" @click.self="viewer?.close()">
      <div class="capture-toolbar">
        <span>{{ alt }}</span>
        <button type="button" :aria-pressed="zoom" @click="zoom = !zoom">{{ zoom ? (zh ? '适应窗口' : 'Fit') : '2×' }}</button>
        <button type="button" autofocus @click="viewer?.close()">{{ zh ? '关闭' : 'Close' }} ×</button>
      </div>
      <div class="viewport" :class="{ zoom }" tabindex="0" role="button"
        :aria-label="zoom ? (zh ? '适应窗口' : 'Fit image') : (zh ? '放大两倍' : 'Zoom 2×')"
        @keydown.enter.prevent="zoom = !zoom" @keydown.space.prevent="zoom = !zoom" @click="zoom = !zoom">
        <img :src="src" :alt="alt" loading="lazy" />
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.capture { min-width: 0; }
.open-capture {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  padding: 0;
  overflow: hidden;
  border: 0;
  color: white;
  background: transparent;
  cursor: zoom-in;
}
.open-capture:focus-visible, .viewport:focus-visible { outline-offset: -4px; }
.open-capture img { width: 100%; height: 100%; object-fit: contain; }
.open-capture svg {
  position: absolute;
  right: 10px;
  bottom: 10px;
  padding: 7px;
  border: 1px solid #ffffff55;
  border-radius: 50%;
  background: #0b0d10dd;
  transition: transform .25s, background .25s;
}
.open-capture:is(:hover, :focus-visible) svg { transform: scale(1.1); background: #2563eb; }
dialog {
  width: min(96vw, 1680px);
  max-width: none;
  max-height: none;
  padding: 0;
  border: 0;
  color: var(--console-text);
  background: var(--console-bg);
  border-radius: 12px;
}
dialog::backdrop { background: #05090fec; }
.capture-toolbar {
  display: flex;
  gap: 10px;
  align-items: center;
  font: 500 12px var(--mono);
  padding: 10px 14px;
}
.capture-toolbar span {
  margin-right: auto;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.capture-toolbar button {
  flex: none;
  min-width: 44px;
  min-height: 44px;
  padding-inline: 12px;
  color: inherit;
  border: 1px solid #ffffff40;
  border-radius: 6px;
  background: #ffffff0d;
  cursor: pointer;
}
.viewport { max-height: calc(94dvh - 64px); overflow: auto; overscroll-behavior: contain; cursor: zoom-in; }
.viewport img { width: 100%; max-height: inherit; object-fit: contain; }
.viewport.zoom { cursor: zoom-out; }
.viewport.zoom img { width: 200%; max-width: none; max-height: none; }
@media (prefers-reduced-motion: no-preference) {
  dialog[open] { animation: enlarge .25s ease-out; }
  @keyframes enlarge { from { opacity: 0; transform: scale(.96); } }
}
</style>
