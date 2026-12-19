<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useCompactView } from '../composables/useCompactView'
import { useLanguage } from '../composables/useLanguage'

defineProps<{
  radar?: boolean
  intro: string
  date: string
  dateLabel: string
  fresh: boolean
  ready: boolean
  facts: { label: string; value: string | number }[]
  chart: string
  scale: string
}>()

const compact = useCompactView()
const { currentLanguage } = useLanguage()
</script>

<template>
  <header class="desk shell" :class="{ radar }">
    <nav class="desk-nav" :aria-label="currentLanguage === 'zh' ? '情报栏目' : 'Signal desk sections'">
      <RouterLink to="/tech-news">Tech Signal</RouterLink>
      <RouterLink to="/tech-news/github">Repository Radar</RouterLink>
      <RouterLink class="desk-back" to="/">← {{ currentLanguage === 'zh' ? '返回作品集' : 'Back to portfolio' }}</RouterLink>
    </nav>
    <div class="desk-grid">
      <div>
        <p class="desk-date">
          {{ currentLanguage === 'zh' ? (fresh ? '今日快照' : '最近快照') : (fresh ? 'Today’s snapshot' : 'Latest snapshot') }}
          <time :datetime="date">{{ dateLabel }}</time>
        </p>
        <h1>{{ radar ? 'Repository' : 'Tech' }} <span>{{ radar ? 'Radar' : 'Signal' }}</span></h1>
        <p class="desk-intro">{{ intro }}</p>
        <dl class="desk-facts">
          <div v-for="fact in facts" :key="fact.label">
            <dt>{{ fact.label }}</dt>
            <dd>{{ fact.value }}</dd>
          </div>
        </dl>
      </div>

      <details v-if="ready" class="desk-chart" :open="!compact">
        <summary>
          <svg viewBox="0 0 26 14" width="26" height="14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
            <path d="M0 8H5L8 2L12 12L16 4L19 8H26" />
          </svg>
          {{ chart }}
        </summary>
        <div class="instrument">
          <header>
            <h2>{{ chart }}</h2>
            <span>{{ scale }}</span>
          </header>
          <slot />
        </div>
      </details>
    </div>
  </header>
</template>

<style scoped>
.desk {
  padding: 86px 0 38px;
}
.desk-nav {
  display: flex;
  align-items: center;
  gap: clamp(22px, 3vw, 42px);
  border-bottom: 1px solid var(--line);
}
.desk-nav a {
  display: inline-flex;
  align-items: center;
  min-height: 48px;
  margin-bottom: -1px;
  border-bottom: 2px solid transparent;
  font: 500 0.84rem var(--body);
  text-decoration: none;
  color: var(--muted);
}
.desk-nav .desk-back {
  margin-left: auto;
  font: 0.75rem var(--mono);
}
.desk-nav a:hover,
.desk-nav a[aria-current] {
  color: var(--blue);
  border-color: currentColor;
}
.desk-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  align-items: center;
  gap: clamp(40px, 6vw, 98px);
  margin-top: 36px;
}
.desk-date {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
  color: var(--muted);
  font: 500 0.75rem var(--mono);
  text-transform: uppercase;
  letter-spacing: 0.07em;
}
.desk-date time {
  color: var(--blue);
}
.desk h1 {
  margin: 0;
  font-size: clamp(3.25rem, 6.7vw, 5.5rem);
  line-height: 1;
  letter-spacing: -0.065em;
}
.desk.radar h1 {
  font-size: clamp(2.3rem, 4.8vw, 4rem);
}
.desk h1 span {
  color: var(--blue);
}
.desk-intro {
  margin: 18px 0 24px;
  max-width: 46ch;
  color: var(--muted);
  line-height: 1.55;
}
.desk-facts {
  display: flex;
  gap: clamp(24px, 3vw, 46px);
  margin: 0;
  padding-top: 14px;
  border-top: 1px solid var(--line-strong);
}
.desk-facts div {
  display: flex;
  flex-direction: column-reverse;
  gap: 4px;
}
.desk-facts dt {
  color: var(--muted);
  font: 0.75rem/1.3 var(--mono);
}
.desk-facts dd {
  margin: 0;
  font: 600 1.5rem/1.1 var(--display);
  font-variant-numeric: tabular-nums;
}
.desk-chart > summary {
  display: none;
}
.instrument {
  --ice: #94ccff;
  --dim: #b2bfd5;
  color: var(--console-text);
  background: radial-gradient(ellipse at 24% 25%, #122f5a, transparent 75%), var(--console-bg);
  border: 1px solid #243957;
  border-radius: 12px;
  padding: 20px 22px 0;
}
.instrument > header {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 18px;
}
.instrument h2 {
  margin: 0;
  font-size: 1rem;
  line-height: 1.35;
}
.instrument header span,
.instrument :deep(button),
.instrument :deep(footer span) {
  color: var(--dim);
  font: 0.72rem/1.4 var(--mono);
  font-variant-numeric: tabular-nums;
}
.instrument :deep(button) {
  position: relative;
  border: none;
  padding: 0;
  cursor: pointer;
  background: transparent;
}
.instrument :deep(button[aria-pressed="true"]) {
  color: white;
  background: linear-gradient(to top, #548af933, transparent);
}
.instrument :deep(:focus-visible) {
  outline: 2px solid var(--ice);
  outline-offset: -2px;
}
.instrument :deep(footer) {
  display: grid;
  align-content: center;
  min-height: 94px;
  padding-block: 12px;
  gap: 4px;
  border-top: 1px solid #ffffff30;
}
.instrument :deep(footer span) {
  color: var(--ice);
}
.instrument :deep(footer a) {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  overflow-wrap: anywhere;
  font-weight: 500;
  font-size: 1rem;
  line-height: 1.32;
  text-decoration: none;
}
.instrument :deep(footer a:hover) {
  text-decoration: underline;
  text-underline-offset: 3px;
}
@media (max-width: 820px) {
  .desk { padding-block: 76px 12px; }
  .desk-grid { grid-template-columns: minmax(0, 1fr); gap: 10px; margin-top: 24px; }
  .desk-date { margin-bottom: 8px; font-size: 0.7rem; }
  .desk h1 { font-size: clamp(2rem, 12vw, 3.6rem); }
  .desk.radar h1 { font-size: clamp(1.9rem, 9.2vw, 3.6rem); }
  .desk-intro { margin: 10px 0 16px; font-size: 0.94rem; }
  .desk-facts { padding-block: 12px; border-bottom: 1px solid var(--line); }
  .desk-facts dd { font-size: 1.25rem; }
  .desk-chart > summary {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    color: var(--blue);
    cursor: pointer;
    font: 500 0.87rem var(--body);
  }
  .desk-chart > summary::-webkit-details-marker { display: none; }
  .desk-chart > summary::after { margin-left: auto; content: '+'; font-size: 1.3rem; }
  .desk-chart[open] > summary::after { content: '−'; }
  .instrument { padding: 16px 12px 0; }
  .instrument :deep(footer a) { display: block; min-height: 44px; }
}
@media (max-width: 500px) {
  .desk-nav .desk-back { display: none; }
}

</style>
