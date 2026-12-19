<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useLanguage } from '../composables/useLanguage'
import type { createOptics } from '../three/optics'

const { currentLanguage } = useLanguage()
const canvas = ref<HTMLCanvasElement>()
const media = matchMedia('(prefers-reduced-motion: reduce)')
const paused = ref(media.matches)
const ready = ref(false)
let scene: ReturnType<typeof createOptics> | undefined
let resize: ResizeObserver | undefined
let observer: IntersectionObserver | undefined
let visible = false, disposed = false, frame = 0, last = 0
let pointer = -1, x = 0, y = 0, yaw = 0, pitch = 0, speed = 0

function schedule() {
  if (!frame && visible && scene && !document.hidden) frame = requestAnimationFrame(render)
}
function render(now: number) {
  frame = 0
  if (!scene || !visible || document.hidden) return
  if (!paused.value && now - last < 30) return schedule()
  const dt = Math.min(.055, (now - last) / 1000)
  last = now
  if (pointer === -1 && !paused.value) {
    yaw += speed * dt
    speed *= Math.exp(-dt * 4.8)
  }
  scene.draw(paused.value || pointer !== -1 ? 0 : dt, yaw, pitch)
  ready.value = true
  if (!paused.value && pointer === -1) schedule()
}
function down(e: PointerEvent) {
  if (!e.isPrimary || e.button !== 0) return
  pointer = e.pointerId
  canvas.value?.setPointerCapture(pointer)
  x = e.clientX
  y = e.clientY
  speed = 0
}
function move(e: PointerEvent) {
  if (e.pointerId !== pointer) return
  yaw += (e.clientX - x) * .011
  speed = Math.max(-7,Math.min(7,(e.clientX - x)*.55))
  if (e.pointerType !== 'touch') pitch += (e.clientY - y)*.011
  x = e.clientX
  y = e.clientY
  schedule()
}
function release() { pointer = -1; schedule() }
function rotate(amount: number) { yaw += amount; speed = 0; schedule() }
function toggle() { paused.value = !paused.value; speed = 0; schedule() }
function preference() { paused.value = media.matches; schedule() }
function stop() {
  ready.value = false
  cancelAnimationFrame(frame)
  observer?.disconnect()
  resize?.disconnect()
  scene?.dispose()
  scene = undefined
}
onMounted(async () => {
  try {
    const { createOptics } = await import('../three/optics')
    if (!canvas.value || disposed) return
    scene = createOptics(canvas.value, stop)
    resize = new ResizeObserver(() => { scene?.resize(); schedule() })
    resize.observe(canvas.value)
    observer = new IntersectionObserver(entries => {
      visible = Boolean(entries[0]?.isIntersecting)
      schedule()
    })
    observer.observe(canvas.value)
    media.addEventListener('change', preference)
    document.addEventListener('visibilitychange', schedule)
    window.addEventListener('portfolio-theme-change', schedule)
  } catch { stop() }
})
onBeforeUnmount(() => {
  disposed = true
  stop()
  media.removeEventListener('change', preference)
  document.removeEventListener('visibilitychange', schedule)
  window.removeEventListener('portfolio-theme-change', schedule)
})
</script>

<template>
  <div class="optics">
    <img v-if="!ready" src="/images/optical-loop.webp" alt="" width="800" height="800">
    <canvas ref="canvas" role="img" :tabindex="ready ? 0 : -1" :aria-hidden="!ready"
      :aria-label="currentLanguage === 'zh' ? '光学回路，拖动或按左右键旋转，空格暂停' : 'Optical loop. Drag or use arrow keys to rotate. Space pauses motion.'"
      @pointerdown="down" @pointermove="move" @lostpointercapture="release"
      @keydown.left.prevent="rotate(-.4)" @keydown.right.prevent="rotate(.4)" @keydown.space.prevent="toggle" />
    <button v-if="ready" class="play-control" type="button" @click="toggle"
      :aria-label="currentLanguage === 'zh' ? (paused ? '开始转动' : '暂停转动') : (paused ? 'Play sculpture' : 'Pause sculpture')">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path v-if="paused" d="M4 2 14 8 4 14Z"/><path v-else d="M4 2h3v12H4zM10 2h3v12h-3z"/>
      </svg>
    </button>
    <span v-if="ready" class="drag-hint">{{ currentLanguage === 'zh' ? '拖动旋转' : 'Drag to rotate' }}</span>
  </div>
</template>

<style scoped>
.optics { position: relative; width:100%; height:100%; }
.optics::before { content:'';position:absolute;inset:86% 18% 0; background:radial-gradient(ellipse, #184bce22,transparent 66%);filter:blur(9px); }
canvas, img { position:absolute; inset:-6%; max-width:none; width:112%; height:112%; object-fit:contain; }
canvas { touch-action:pan-y pinch-zoom; cursor:grab; }
canvas:active { cursor:grabbing; }
button { display:grid; place-items:center; position:absolute; right:0; bottom:0; width:44px;height:44px; color:var(--ink); background:var(--surface-soft); border:1px solid var(--line-strong); border-radius:50%; cursor:pointer; }
button:hover { background:var(--solid-bg);color:var(--solid-text); }
.drag-hint { position:absolute; left:0;bottom:12px; font: .75rem var(--mono);color:var(--muted);pointer-events:none; }
@media(max-width:700px){.drag-hint{font-size:.75rem;bottom:4px}button{bottom:-10px}}
</style>
