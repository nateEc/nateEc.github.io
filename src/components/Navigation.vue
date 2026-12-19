<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useLanguage } from '../composables/useLanguage'
import { useTheme } from '../composables/useTheme'

const route = useRoute()
const menuOpen = ref(false)
const header = ref<HTMLElement>()
const menuButton = ref<HTMLButtonElement>()
let compact: MediaQueryList | undefined
const { currentLanguage, toggleLanguage } = useLanguage()
const { currentTheme, toggleTheme } = useTheme()

const copy = computed(() => currentLanguage.value === 'zh'
  ? {
      work: '案例',
      experience: '经历',
      notes: '文章',
      signals: '情报',
      contact: '联系',
      menu: '菜单',
      primary: '主导航',
      home: '首页',
      close: '关闭菜单',
      switchLabel: 'Switch to English',
      themeToDark: '切换到深色模式',
      themeToLight: '切换到浅色模式',
      resume: '简历',
    }
  : {
      work: 'Casebook',
      experience: 'Experience',
      notes: 'Notes',
      signals: 'Signals',
      contact: 'Contact',
      menu: 'Menu',
      primary: 'Primary navigation',
      home: 'Home',
      close: 'Close menu',
      switchLabel: '切换到中文',
      themeToDark: 'Switch to dark mode',
      themeToLight: 'Switch to light mode',
      resume: 'Résumé',
    })

const navItems = computed(() => [
  { key: 'work', to: { path: '/', hash: '#work' }, label: copy.value.work },
  { key: 'experience', to: { path: '/', hash: '#experience' }, label: copy.value.experience },
  { key: 'notes', to: { path: '/', hash: '#blog' }, label: copy.value.notes },
  { key: 'signals', to: { path: '/tech-news' }, route: '/tech-news', label: copy.value.signals },
  { key: 'contact', to: { path: '/', hash: '#contact' }, label: copy.value.contact },
].map(item => ({
  ...item,
  current: item.route
    ? route.path === item.route || route.path.startsWith(item.route + '/')
    : route.path === '/' && route.hash === item.to.hash,
})))

const resumeHref = computed(() => currentLanguage.value === 'zh' ? '/resume-zh.pdf' : '/resume-en.pdf')
const themeLabel = computed(() => currentTheme.value === 'dark' ? copy.value.themeToLight : copy.value.themeToDark)

const closeMenu = (restoreFocus = true) => {
  if (!menuOpen.value) return
  menuOpen.value = false
  if (restoreFocus) menuButton.value?.focus({ preventScroll: true })
}

watch(menuOpen, (open, _, onCleanup) => {
  if (!open) return
  const previousOverflow = document.body.style.overflow
  const background = document.querySelectorAll<HTMLElement>('#main-content:not([inert]), .site-footer:not([inert]), .skip-link:not([inert])')
  document.body.style.overflow = 'hidden'
  background.forEach(element => { element.inert = true })
  menuButton.value?.focus({ preventScroll: true })
  onCleanup(() => {
    document.body.style.overflow = previousOverflow
    background.forEach(element => { element.inert = false })
  })
})

const menuKeydown = (event: KeyboardEvent) => {
  if (!menuOpen.value) return
  if (event.key === 'Escape') {
    event.preventDefault()
    closeMenu()
    return
  }
  if (event.key !== 'Tab' || !header.value) return
  const first = header.value.querySelector<HTMLElement>('.wordmark')
  const last = header.value.querySelector<HTMLElement>('#mobile-menu a:last-child')
  if (!first || !last) return
  if (event.shiftKey ? event.target === first : event.target === last) {
    event.preventDefault()
    const next = event.shiftKey ? last : first
    next.focus()
  }
}

const onResize = () => {
  if (!compact?.matches && menuOpen.value) {
    closeMenu(false)
    header.value?.querySelector<HTMLElement>('.wordmark')?.focus({ preventScroll: true })
  }
}
watch(() => route.fullPath, () => closeMenu())
onMounted(() => {
  compact = matchMedia('(max-width: 1000px)')
  compact.addEventListener('change', onResize)
})
onBeforeUnmount(() => compact?.removeEventListener('change', onResize))
</script>

<template>
  <header ref="header" class="site-header" @keydown="menuKeydown">
    <div class="shell nav-shell">
      <RouterLink class="wordmark" to="/" :aria-label="`Nathan Shan — ${copy.home}`" @click="closeMenu()">
        <span class="wordmark__mark" aria-hidden="true">
          <img src="/images/nav-portrait-20261023.webp" alt="" width="34" height="34">
        </span>
        <span class="wordmark__name">Nathan Shan</span>
      </RouterLink>

      <nav class="desktop-nav" :aria-label="copy.primary">
        <RouterLink
          v-for="item in navItems"
          :key="item.key"
          :to="item.to"
          :class="{ 'is-current': item.current }"
          :aria-current="item.current ? 'location' : undefined"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="nav-actions">
        <RouterLink class="play-button" to="/play" :aria-label="currentLanguage === 'zh' ? '玩 Little Sunshine 贪吃蛇' : 'Play Little Sunshine Snake'" :title="currentLanguage === 'zh' ? '休息一下，玩贪吃蛇' : 'Take a break. Play Snake.'" :aria-current="route.path === '/play' ? 'page' : undefined" @click="closeMenu()">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 17h10a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h8"/><circle cx="18" cy="5" r="2"/><circle class="snake-food" cx="4" cy="5" r="1"/></svg><span>{{ currentLanguage === 'zh' ? '玩一下' : 'Play' }}</span>
        </RouterLink>
        <button
          class="theme-button"
          type="button"
          :aria-label="themeLabel"
          :title="themeLabel"
          :aria-pressed="currentTheme === 'dark'"
          @click="toggleTheme"
        >
          <svg class="theme-icon theme-icon--moon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20.2 15.2A8.4 8.4 0 0 1 8.8 3.8 8.5 8.5 0 1 0 20.2 15.2Z" />
          </svg>
          <svg class="theme-icon theme-icon--sun" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="3.4" />
            <path d="M12 2.5v2M12 19.5v2M4.5 12h-2M21.5 12h-2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
          </svg>
        </button>
        <button class="language-button" type="button" :aria-label="copy.switchLabel" @click="toggleLanguage">
          {{ currentLanguage === 'en' ? '中' : 'EN' }}
        </button>
        <a class="resume-link" :href="resumeHref" target="_blank" rel="noopener">
          {{ copy.resume }} <span aria-hidden="true">↗</span>
        </a>
        <button
          ref="menuButton"
          class="menu-button"
          type="button"
          :aria-expanded="menuOpen"
          aria-controls="mobile-menu"
          :aria-label="menuOpen ? copy.close : copy.menu"
          @click="menuOpen ? closeMenu() : menuOpen = true"
        >
          <span></span><span></span>
        </button>
      </div>
    </div>

    <div id="mobile-menu" :class="['mobile-menu', { 'is-open': menuOpen }]" :aria-hidden="!menuOpen" :inert="!menuOpen">
      <nav :aria-label="copy.primary">
        <RouterLink
          v-for="item in navItems"
          :key="item.key"
          :to="item.to"
          :class="{ 'is-current': item.current }"
          :aria-current="item.current ? 'location' : undefined"
          @click="closeMenu()"
        >
          {{ item.label }}
          <span aria-hidden="true">→</span>
        </RouterLink>
        <a :href="resumeHref" target="_blank" rel="noopener" @click="closeMenu()">
          {{ copy.resume }} <span aria-hidden="true">↗</span>
        </a>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 100;
  border-bottom: 1px solid var(--header-line);
  background: var(--header-bg);
  backdrop-filter: blur(20px);
}

.nav-shell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 72px;
}

.nav-shell a,
.nav-shell button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  text-decoration: none;
}

.wordmark {
  min-width: 44px;
  gap: 10px;
  color: var(--ink);
  font: 700 1.05rem/1 var(--display);
  letter-spacing: -.04em;
  white-space: nowrap;
}

.wordmark__mark {
  flex: none;
  overflow: hidden;
  border-radius: 10px;
}

.desktop-nav {
  display: flex;
  gap: clamp(18px, 2.1vw, 32px);
}

.desktop-nav a,
.resume-link {
  position: relative;
  color: var(--muted);
  font: 500 .9rem/1.25 var(--body);
  letter-spacing: -.015em;
  transition: color 180ms;
}

.desktop-nav a::after {
  position: absolute;
  inset: auto 0 4px;
  height: 2px;
  background: var(--blue);
  content: '';
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 180ms ease;
}

.desktop-nav a:hover,
.desktop-nav a.is-current,
.resume-link:hover {
  color: var(--ink);
}

.desktop-nav a:hover::after,
.desktop-nav a.is-current::after {
  transform: scaleX(1);
}

.nav-actions {
  display: flex;
  align-items: center;
}

.nav-actions button,
.play-button {
  min-width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 10px;
  color: var(--ink);
  background: transparent;
  font: 600 .8125rem/1 var(--mono);
  cursor: pointer;
  transition: background 180ms, color 180ms;
}

.nav-actions button:hover,
.play-button:hover,
.play-button[aria-current] {
  color: var(--blue);
  background: var(--blue-soft);
}

.nav-actions .play-button {
  gap: 6px;
  padding-inline: 8px;
  color: var(--teal);
}

.play-button svg,
.theme-icon {
  width: 19px;
  height: 19px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.7;
}

.play-button circle { fill: currentColor; }
.play-button .snake-food { color: var(--amber); }

.resume-link {
  gap: 4px;
  margin-inline-start: 8px;
  color: var(--ink);
}

.theme-button {
  position: relative;
  overflow: hidden;
}

.theme-icon {
  position: absolute;
  transition: opacity 180ms ease, transform 220ms ease;
}

.theme-icon--moon {
  fill: currentColor;
  stroke: none;
}

.theme-icon--sun {
  opacity: 0;
  transform: rotate(-35deg) scale(.55);
}

:global(html[data-theme='dark'] .theme-icon--moon) {
  opacity: 0;
  transform: rotate(35deg) scale(.55);
}

:global(html[data-theme='dark'] .theme-icon--sun) {
  opacity: 1;
  transform: rotate(0) scale(1);
}

.nav-actions .menu-button {
  display: none;
  flex-direction: column;
  gap: 6px;
}

.menu-button span {
  width: 22px;
  height: 2px;
  border-radius: 1px;
  background: currentColor;
  transition: transform 180ms ease;
}

.menu-button[aria-expanded='true'] span:first-child {
  transform: translateY(4px) rotate(45deg);
}

.menu-button[aria-expanded='true'] span:last-child {
  transform: translateY(-4px) rotate(-45deg);
}

.mobile-menu {
  position: absolute;
  inset: 100% 0 auto;
  height: calc(100dvh - 72px);
  padding: 14px 24px max(32px, env(safe-area-inset-bottom));
  overflow-y: auto;
  overscroll-behavior: contain;
  visibility: hidden;
  background: var(--paper);
  opacity: 0;
  transition: opacity 180ms ease, visibility 180ms;
}

.mobile-menu.is-open {
  visibility: visible;
  opacity: 1;
}

.mobile-menu a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: clamp(14px, 2.6dvh, 24px) 0;
  border-bottom: 1px solid var(--line);
  color: var(--ink);
  font: 600 clamp(1.75rem, 9vw, 3rem)/1.15 var(--display);
  letter-spacing: -.04em;
  text-decoration: none;
}

.mobile-menu a span {
  color: var(--muted);
  font: 400 1.5rem/1 var(--body);
}

.mobile-menu a.is-current,
.mobile-menu a:hover {
  color: var(--blue);
}

@media (max-width: 1140px) {
  .play-button span { display: none; }
}

@media (max-width: 1000px) {
  .desktop-nav,
  .nav-actions .resume-link { display: none; }
  .nav-actions .menu-button { display: inline-flex; }
  .nav-actions { gap: 4px; }
}

@media (max-width: 520px) {
  .nav-shell { width: calc(100% - 20px); }
  .nav-actions { gap: 0; }
}

@media (max-width: 350px) {
  .wordmark__name { display: none; }
}
</style>
