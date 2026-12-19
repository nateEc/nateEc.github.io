<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import DubStudioDemo from '../components/case-demos/DubStudioDemo.vue'
import HiPilotTourDemo from '../components/case-demos/HiPilotTourDemo.vue'
import KnowledgeDeliveryDemo from '../components/case-demos/KnowledgeDeliveryDemo.vue'
import RegressionReplayDemo from '../components/case-demos/RegressionReplayDemo.vue'
import { caseStudies, localize } from '../data/portfolio'
import { useLanguage } from '../composables/useLanguage'
import { setPageMeta } from '../composables/usePageMeta'

const route = useRoute()
const { currentLanguage } = useLanguage()

const study = computed(() => caseStudies.find((item) => item.slug === route.params.slug))
const next = computed(() => study.value && caseStudies[(caseStudies.indexOf(study.value) + 1) % caseStudies.length])
const copy = computed(() => currentLanguage.value === 'zh'
  ? {
      back: '返回案例总览',
      demo: '交互演示',
      explore: '直接体验',
      next: '下一个案例',
      nav: '案例导航',
      evidence: '可核验证据',
      challenge: '问题与约束',
      constraints: '约束',
      architecture: '系统路径',
      decisions: '关键决策',
      outcomes: '结果',
      stack: '实现栈',
      source: '查看源码',
      missing: '没有找到这个案例。',
      home: '返回首页',
    }
  : {
      back: 'Back to casebook',
      demo: 'Interactive demo',
      explore: 'Try the demo',
      next: 'Next case',
      nav: 'Case study navigation',
      evidence: 'Verifiable evidence',
      challenge: 'Problem & constraints',
      constraints: 'Constraints',
      architecture: 'System path',
      decisions: 'Decisions that mattered',
      outcomes: 'What changed',
      stack: 'Implementation stack',
      source: 'View source',
      missing: 'This case study does not exist.',
      home: 'Return home',
    })

const t = (text: { en: string; zh: string }) => localize(text, currentLanguage.value)

watchEffect(() => {
  if (study.value) {
    setPageMeta({
      title: `${t(study.value.title)} — Nathan Shan`,
      description: t(study.value.summary),
      path: `/case-studies/${study.value.slug}`,
    })
  }
})
</script>

<template>
  <main v-if="study" :class="['case-page', `accent-${study.accent}`]">
    <header class="case-hero">
      <div class="shell">
        <RouterLink class="case-back" :to="{ path: '/', hash: '#work' }">← {{ copy.back }}</RouterLink>
        <div class="case-hero__grid">
          <div>
            <p class="eyebrow">{{ t(study.kind) }} · {{ study.period }}</p>
            <h1>{{ t(study.title) }}</h1>
            <RouterLink class="demo-shortcut" to="#demo">{{ copy.explore }} <span aria-hidden="true">↓</span></RouterLink>
          </div>
          <div class="case-intro">
            <p class="case-thesis">{{ t(study.thesis) }}</p>
            <p>{{ t(study.summary) }}</p>
            <a v-if="study.sourceUrl" class="text-link" :href="study.sourceUrl" target="_blank" rel="noopener noreferrer">
              {{ copy.source }} ↗
            </a>
          </div>
        </div>
      </div>
    </header>

    <section id="demo" class="case-demo-section" tabindex="-1" :aria-labelledby="`${study.slug}-demo`">
      <div class="shell">
        <nav class="demo-section-label" :aria-label="copy.nav">
          <p :id="`${study.slug}-demo`" class="mono-label">01 / {{ copy.demo }}</p>
          <RouterLink to="#evidence">{{ copy.evidence }}</RouterLink>
          <RouterLink to="#system">{{ copy.architecture }}</RouterLink>
          <RouterLink to="#outcomes">{{ copy.outcomes }}</RouterLink>
        </nav>
        <RegressionReplayDemo v-if="study.slug === 'agent-failure-regression'" :language="currentLanguage" />
        <HiPilotTourDemo v-else-if="study.slug === 'hipilot-desktop'" :language="currentLanguage" />
        <DubStudioDemo v-else-if="study.slug === 'yt-dub-studio'" :language="currentLanguage" />
        <KnowledgeDeliveryDemo v-else-if="study.slug === 'enterprise-knowledge-delivery'" :language="currentLanguage" />
      </div>
    </section>

    <section id="evidence" class="case-section evidence-section" :aria-labelledby="`${study.slug}-evidence`">
      <div class="shell">
        <p :id="`${study.slug}-evidence`" class="mono-label">02 / {{ copy.evidence }}</p>
        <div class="evidence-grid">
          <article v-for="item in study.evidence" :key="item.value">
            <strong>{{ item.value }}</strong>
            <h2>{{ t(item.label) }}</h2>
            <p>{{ t(item.detail) }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="case-section">
      <div class="shell case-two-column">
        <div>
          <p class="mono-label">03 / 06</p>
          <h2>{{ copy.challenge }}</h2>
        </div>
        <div class="case-prose">
          <p class="lead">{{ t(study.challenge) }}</p>
          <h3>{{ copy.constraints }}</h3>
          <ul class="constraint-list">
            <li v-for="constraint in study.constraints" :key="constraint.en">{{ t(constraint) }}</li>
          </ul>
        </div>
      </div>
    </section>

    <section id="system" class="case-section architecture-section">
      <div class="shell">
        <div class="case-section-heading">
          <p class="mono-label">04 / 06</p>
          <h2>{{ copy.architecture }}</h2>
        </div>
        <ol class="architecture-flow">
          <li v-for="(step, index) in study.architecture" :key="step.key">
            <span>0{{ index + 1 }}</span>
            <h3>{{ t(step.label) }}</h3>
            <p>{{ t(step.detail) }}</p>
          </li>
        </ol>
      </div>
    </section>

    <section class="case-section">
      <div class="shell">
        <div class="case-section-heading">
          <p class="mono-label">05 / 06</p>
          <h2>{{ copy.decisions }}</h2>
        </div>
        <div class="decision-grid">
          <article v-for="(decision, index) in study.decisions" :key="decision.title.en">
            <span>0{{ index + 1 }}</span>
            <h3>{{ t(decision.title) }}</h3>
            <p>{{ t(decision.body) }}</p>
          </article>
        </div>
      </div>
    </section>

    <section id="outcomes" class="case-section outcome-section">
      <div class="shell case-two-column">
        <div>
          <p class="mono-label">06 / 06</p>
          <h2>{{ copy.outcomes }}</h2>
        </div>
        <div>
          <ul class="outcome-list">
            <li v-for="outcome in study.outcomes" :key="outcome.en">{{ t(outcome) }}</li>
          </ul>
          <div class="stack-block">
            <p class="mono-label">{{ copy.stack }}</p>
            <ul class="tag-list">
              <li v-for="item in study.stack" :key="item">{{ item }}</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <nav class="case-next" :aria-label="copy.nav">
      <RouterLink v-if="next" class="shell next-study" :to="`/case-studies/${next.slug}`">
        <span>{{ copy.next }}</span>
        <strong>{{ t(next.title) }}</strong>
        <span aria-hidden="true">→</span>
      </RouterLink>
      <div class="shell">
        <RouterLink :to="{ path: '/', hash: '#work' }">← {{ copy.back }}</RouterLink>
        <a href="mailto:nathanshanusa@gmail.com">{{ currentLanguage === 'zh' ? '讨论类似系统' : 'Discuss a similar system' }} →</a>
      </div>
    </nav>
  </main>

  <main v-else class="missing-case shell">
    <p class="eyebrow">404 / Case study</p>
    <h1>{{ copy.missing }}</h1>
    <RouterLink class="button" to="/">{{ copy.home }}</RouterLink>
  </main>
</template>

<style scoped>
.case-page {
  padding-top: 72px;
  overflow-wrap: anywhere;
  --case-accent: var(--blue);
  --case-soft: var(--blue-soft);
}

.case-hero {
  padding: 30px 0 48px;
  border-bottom: 1px solid var(--line);
  background: radial-gradient(ellipse at 5% 120%, var(--case-soft), transparent 65%);
}

.case-page.accent-teal {
  --case-accent: var(--teal);
  --case-soft: var(--teal-soft);
}

.case-page.accent-amber {
  --case-accent: var(--amber);
  --case-soft: var(--amber-soft);
}

.case-page.accent-violet {
  --case-accent: #6745b6;
  --case-soft: #eee8ff;
}

:global(html[data-theme='dark'] .case-page.accent-violet) {
  --case-accent: #b397ff;
  --case-soft: #241c3b;
}

.case-hero .eyebrow,
.case-hero .mono-label {
  color: var(--case-accent);
}

.case-back {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  margin-bottom: 28px;
  color: var(--muted);
  font-family: var(--mono);
  font-size: 0.72rem;
  text-underline-offset: 4px;
}

.case-hero__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(320px, 0.9fr);
  gap: clamp(32px, 5vw, 80px);
  align-items: end;
}

.case-hero h1 {
  max-width: 760px;
  margin: 22px 0 0;
  font-size: clamp(3rem, 6.2vw, 5.6rem);
  line-height: 1.02;
  text-wrap: balance;
}

.demo-shortcut {
  display: inline-flex;
  align-items: center;
  gap: 18px;
  margin-top: 26px;
  padding-inline: 18px;
  min-height: 46px;
  border-radius: 6px;
  font: 500 .8rem var(--mono);
  text-decoration: none;
  color: var(--solid-text);
  background: var(--solid-bg);
}
.demo-shortcut span { transition: translate .25s; }
.demo-shortcut:is(:hover,:focus-visible) span { translate: 0 3px; }

.case-intro .case-thesis {
  color: var(--ink);
  font-family: var(--display);
  font-size: clamp(1.35rem, 2.15vw, 1.85rem);
  font-weight: 500;
  letter-spacing: -0.03em;
  line-height: 1.3;
  margin-bottom: 16px;
}

.case-intro > p {
  color: var(--muted);
  font-size: 1.02rem;
}
.case-intro > p:last-child { margin-bottom: 0; }
.case-intro .text-link { min-height: 44px; }

.case-demo-section {
  padding: 18px 0 60px;
  border-bottom: 1px solid var(--line);
  background: var(--paper-deep);
}

.demo-section-label {
  display: flex;
  flex-wrap: wrap;
  gap: 0 24px;
  align-items: center;
  margin-bottom: 14px;
}

.demo-section-label p {
  margin: 0 auto 0 0;
  color: var(--case-accent);
}

.demo-section-label a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: var(--muted);
  font: .75rem var(--mono);
  text-underline-offset: 5px;
}
.demo-section-label a:hover { color: var(--case-accent); }

.case-section {
  padding: 96px 0;
  border-bottom: 1px solid var(--line);
}

.evidence-section {
  padding: 44px 0 74px;
  background: var(--console-bg);
}

.evidence-section .mono-label {
  margin-bottom: 30px;
  color: #7e8da4;
}

.evidence-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.evidence-grid article {
  padding: 8px 32px 8px 0;
  border-right: 1px solid #303845;
}

.evidence-grid article + article {
  padding-left: 32px;
}

.evidence-grid article:last-child {
  border: 0;
}

.evidence-grid strong {
  display: block;
  margin-bottom: 16px;
  color: #f4f7fb;
  font-family: var(--display);
  font-size: clamp(2rem, 4.15vw, 3.9rem);
  letter-spacing: -.05em;
  line-height: 1;
}

.evidence-grid h2 {
  margin-bottom: 5px;
  color: #e4e9f0;
  font-size: 1rem;
  letter-spacing: -0.01em;
}

.evidence-grid p {
  margin: 0;
  color: #8f9bad;
  font-size: 0.86rem;
}

.case-two-column {
  display: grid;
  grid-template-columns: minmax(220px, 0.65fr) minmax(0, 1.35fr);
  gap: clamp(48px, 9vw, 130px);
}

.case-section:not(.evidence-section) h2 {
  max-width: 560px;
  margin: 17px 0 0;
  font-size: clamp(2.4rem, 5vw, 4.9rem);
  line-height: 1.05;
}

.case-section .case-two-column h2 {
  font-size: clamp(2rem, 3.5vw, 3.4rem);
}

.case-prose .lead {
  margin-bottom: 45px;
  color: var(--ink);
  font-family: var(--display);
  font-size: clamp(1.35rem, 2.3vw, 1.95rem);
  letter-spacing: -0.025em;
  line-height: 1.42;
}

.case-prose h3 {
  margin-bottom: 16px;
  font-size: 1rem;
}

.constraint-list,
.outcome-list {
  padding: 0;
  margin: 0;
  list-style: none;
}

.constraint-list li,
.outcome-list li {
  position: relative;
  padding: 17px 0 17px 28px;
  border-top: 1px solid var(--line);
  color: var(--muted);
}

.constraint-list li:last-child,
.outcome-list li:last-child {
  border-bottom: 1px solid var(--line);
}

.constraint-list li::before,
.outcome-list li::before {
  position: absolute;
  top: 20px;
  left: 3px;
  color: var(--blue);
  font-family: var(--mono);
  content: '→';
}

.architecture-section {
  background: var(--paper-deep);
}

.case-section-heading {
  display: flex;
  justify-content: space-between;
  gap: 30px;
  align-items: end;
  margin-bottom: 55px;
}

.architecture-flow {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  padding: 0;
  margin: 0;
  counter-reset: flow;
  list-style: none;
}

.architecture-flow li {
  position: relative;
  min-height: 192px;
  padding: 21px 20px;
  border: 1px solid var(--line-strong);
  background: var(--surface-soft);
}

.architecture-flow li + li {
  border-left: 0;
}

.architecture-flow li:not(:last-child)::after {
  position: absolute;
  top: 50%;
  right: -9px;
  z-index: 2;
  display: grid;
  width: 18px;
  height: 18px;
  place-items: center;
  border-radius: 50%;
  color: white;
  background: var(--blue);
  content: '›';
  transform: translateY(-50%);
}

.architecture-flow span,
.decision-grid span {
  color: var(--blue);
  font-family: var(--mono);
  font-size: 0.67rem;
}

.architecture-flow h3 {
  margin: 48px 0 7px;
  font-size: 1.02rem;
}

.architecture-flow p {
  margin: 0;
  color: var(--muted);
  font-size: 0.85rem;
}

.decision-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.decision-grid article {
  min-height: 280px;
  padding: 28px;
  border: 1px solid var(--line);
  background: var(--surface-soft);
}

.decision-grid h3 {
  margin: 65px 0 12px;
  font-size: 1.35rem;
}

.decision-grid p {
  margin: 0;
  color: var(--muted);
}

.outcome-section {
  background: var(--surface-soft);
}

.stack-block {
  margin-top: 48px;
}

.stack-block .mono-label {
  margin-bottom: 14px;
}

.case-next {
  padding: 36px 0;
  color: var(--console-text);
  background: var(--console-bg);
}

.case-next .shell {
  display: flex;
  justify-content: space-between;
  gap: 30px;
}

.case-next .next-study {
  display: grid;
  grid-template-columns: auto 1fr auto;
  border-bottom: 1px solid #303845;
  align-items: center;
  padding: 12px 0 36px;
  margin-bottom: 30px;
  text-decoration: none;
}
.next-study strong {
  color: var(--console-text);
  font: 500 clamp(1.8rem, 4.5vw, 3.75rem)/1.1 var(--display);
  letter-spacing: -.04em;
}
.next-study span:last-child {
  font: 400 36px var(--display);
  color: #9db7ff;
  transition: translate .3s;
}
.next-study:is(:hover,:focus-visible) span:last-child { translate: 7px; }

.case-next a {
  color: #d9e0ea;
  font-family: var(--mono);
  font-size: 0.75rem;
  text-underline-offset: 5px;
}

.missing-case {
  min-height: calc(100vh - 72px);
  padding-top: 200px;
}

.missing-case h1 {
  max-width: 700px;
  margin: 25px 0 40px;
  font-size: clamp(3rem, 7vw, 6.5rem);
  line-height: 0.95;
}

@media (max-width: 850px) {
  .case-hero__grid,
  .case-two-column {
    grid-template-columns: 1fr;
  }

  .case-back { margin-bottom: 16px; }

  .evidence-grid,
  .decision-grid {
    grid-template-columns: 1fr;
  }

  .evidence-grid article,
  .evidence-grid article + article {
    padding: 24px 0;
    border-right: 0;
    border-bottom: 1px solid #303845;
  }

  .architecture-flow {
    grid-template-columns: 1fr;
  }

  .architecture-flow li + li {
    border-top: 0;
    border-left: 1px solid var(--line-strong);
  }

  .architecture-flow li:not(:last-child)::after {
    top: auto;
    right: 50%;
    bottom: -9px;
    transform: translateX(50%) rotate(90deg);
  }
}

@media (max-width: 560px) {
  .case-hero {
    padding: 16px 0 30px;
  }

  .case-hero h1 {
    font-size: clamp(2.35rem, 11.7vw, 4rem);
  }

  .case-section {
    padding: 50px 0;
  }

  .case-demo-section {
    padding: 24px 0 40px;
  }

  .demo-section-label {
    gap: 4px 16px;
  }

  .demo-section-label p { width: 100%; }
  .demo-section-label a { font-size: 11px; }
  .case-next .next-study { grid-template-columns: 1fr auto; gap: 12px; }
  .next-study span:first-child { grid-column: 1 / -1; }

  .case-section-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .case-next .shell {
    flex-direction: column;
  }
}
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .architecture-flow li {
      animation: assemble linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 65%;
    }
    @keyframes assemble { from { opacity: .45; translate: 0 14px; } }
  }
}
</style>
