<script setup lang="ts">
import { computed, ref, onBeforeUnmount } from 'vue'
import { useLanguage } from '../composables/useLanguage'

const { currentLanguage } = useLanguage()
const zh = computed(() => currentLanguage.value === 'zh')
const dialog = ref<HTMLDialogElement>()
const video = ref<HTMLVideoElement>()
const active = ref(0)
const failed = ref(false)
const shots = ['HiPilot Desktop', 'YT Dub Studio', 'DSH Git Workbench']
function open() {
  if (!dialog.value) return
  dialog.value.showModal()
  if (!video.value) return
  video.value.currentTime = 0
  void video.value.play().catch(() => {})
}
function update() { active.value = Math.min(2, Math.floor((video.value?.currentTime || 0) / 6)) }
function seek(i: number) {
  const clip = video.value
  if (!clip) return
  clip.currentTime = i * 6
  if (clip.paused) void clip.play().catch(() => {})
}
onBeforeUnmount(() => dialog.value?.close())
defineExpose({ open })
</script>
<template>
  <dialog ref="dialog" aria-labelledby="reel-title" @close="video?.pause()" @click.self="dialog?.close()">
    <div>
      <header><strong id="reel-title">{{ zh ? '作品短片' : 'Selected work' }}</strong>
        <button type="button" autofocus @click="dialog?.close()">{{ zh ? '关闭' : 'Close' }} ×</button>
      </header>
      <p v-if="failed">{{ zh ? '视频无法加载，请查看下方的项目演示。' : 'Film unavailable. Explore the project demos below.' }}</p>
      <video v-else ref="video" src="/demos/cinema/showreel.mp4" preload="none" controls playsinline muted @timeupdate="update" @error="failed = true" :aria-label="zh ? '三个项目的真实界面剪辑，无声' : 'Silent montage of the three project interfaces'"/>
      <nav :aria-label="zh ? '视频章节' : 'Film chapters'">
        <button v-for="(shot,i) in shots" :key="shot" type="button" :aria-pressed="active === i" :disabled="failed" @click="seek(i)">{{ shot }}</button>
      </nav>
    </div>
  </dialog>
</template>
<style scoped>
dialog { width:min(1080px,96vw);max-width:none;max-height:96dvh;background:#090c13;color:#fff;border:0;border-radius:14px;padding:0; }
dialog::backdrop { background:#050913d9;backdrop-filter:blur(13px); }
header,nav { display:flex;justify-content:space-between;align-items:center;padding:8px 20px;gap:8px; }
button { min-height:44px;border:0;background:transparent;color:#bac5d7;cursor:pointer;font-size:.9rem;padding:0; }
button:hover,button[aria-pressed=true]{color:#fff;text-decoration:underline;text-underline-offset:5px}
video { display:block;width:100%;aspect-ratio:16/9;max-height:calc(94dvh - 124px);background:#000; }
:global(html:has(dialog[open])) { overflow:hidden }
@media(max-width:520px){header,nav{padding:6px 12px}nav button{font-size:.8125rem}}
</style>
