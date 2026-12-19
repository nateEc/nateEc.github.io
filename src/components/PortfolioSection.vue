<script setup lang="ts">
import { computed } from 'vue'
import CaseGallery from './CaseGallery.vue'
import CaseCapture from './CaseCapture.vue'
import { localize, projects, upstreamContributions } from '../data/portfolio'
import { useLanguage } from '../composables/useLanguage'

const { currentLanguage } = useLanguage()

const copy = computed(() => currentLanguage.value === 'zh'
  ? {
      kicker: '精选工作',
      title: '工程案例',
      subtitle: '回放一次失败，查看桌面 Agent，试听配音，或沿着结论追溯来源。企业案例均已脱敏。',
      archiveKicker: '产品归档',
      archiveTitle: '开源项目',
      upstreamKicker: '开源贡献',
      upstreamTitle: '上游合入记录',
      upstreamIntro: '在 MetaBot 和 T3 Code 中合入的 14 个补丁，涵盖运行时可靠性、工作台稳定性与开发环境。',
      merged: '已合入',
      inspectMerge: '查看已合入 PR',
      snapshot: '核验快照 · 2026 年 8 月 31 日',
      role: '负责',
      screenshot: '应用截图',
      details: '我的职责与技术栈',
      source: '查看源码',
      live: '在线体验',
    }
  : {
      kicker: 'Selected work',
      title: 'Engineering cases',
      subtitle: 'Replay a failure, explore a desktop agent, compare voice tracks or trace a claim to its source. Company examples are sanitized.',
      archiveKicker: 'Product archive',
      archiveTitle: 'Open-source builds',
      upstreamKicker: 'Contributions',
      upstreamTitle: 'Merged upstream',
      upstreamIntro: '14 patches to MetaBot and T3 Code covering runtime reliability, workbench stability and developer setup.',
      merged: 'merged',
      inspectMerge: 'Review merged PRs',
      snapshot: 'Verified snapshot · 31 Aug 2026',
      role: 'Scope',
      screenshot: 'application screenshot',
      details: 'My role and tools',
      source: 'View source',
      live: 'Live',
    })

const t = (text: { en: string; zh: string }) => localize(text, currentLanguage.value)
const mergedContributions = upstreamContributions.reduce((sum, contribution) => sum + contribution.merged, 0)
</script>

<template>
  <section id="work" class="section portfolio" aria-labelledby="work-title">
    <div class="shell">
      <div class="section-heading">
        <p class="eyebrow">{{ copy.kicker }}</p>
        <div>
          <h2 id="work-title">{{ copy.title }}</h2>
          <p class="section-heading__copy">{{ copy.subtitle }}</p>
        </div>
      </div>

      <CaseGallery />

      <section class="upstream-ledger" aria-labelledby="upstream-title">
        <header class="upstream-ledger__heading">
          <div>
            <p class="eyebrow">{{ copy.upstreamKicker }}</p>
            <h2 id="upstream-title">{{ copy.upstreamTitle }}</h2>
          </div>
          <div>
            <p>{{ copy.upstreamIntro }}</p>
            <span>{{ copy.snapshot }}</span>
          </div>
        </header>

        <div class="upstream-ledger__rail">
          <p class="upstream-ledger__total"><strong>{{ mergedContributions }}</strong><span>{{ copy.merged }}</span></p>
          <article v-for="contribution in upstreamContributions" :key="contribution.project" class="upstream-entry">
            <div class="upstream-entry__topline">
              <span>{{ contribution.project }}</span>
              <strong>{{ contribution.merged }} {{ copy.merged }}</strong>
            </div>
            <h3>{{ t(contribution.focus) }}</h3>
            <p>{{ t(contribution.detail) }}</p>
            <a :href="contribution.sourceUrl" target="_blank" rel="noopener noreferrer">{{ copy.inspectMerge }} ↗</a>
          </article>
        </div>
      </section>

      <div class="archive-heading">
        <p class="eyebrow">{{ copy.archiveKicker }}</p>
        <h2>{{ copy.archiveTitle }}</h2>
      </div>

      <div class="project-grid">
        <article :class="['project-card', { 'project-card--featured': project.featured }]" v-for="project in projects" :key="project.title">
          <CaseCapture class="project-image" :src="project.image" :alt="`${project.title} — ${copy.screenshot}`" />
          <div class="project-content">
            <p class="mono-label"><span>{{ t(project.context) }}</span><span>{{ project.period }}</span></p>
            <h3>{{ project.title }}</h3>
            <p>{{ t(project.summary) }}</p>
            <details>
              <summary>{{ copy.details }}</summary>
              <p class="project-role"><strong>{{ copy.role }}:</strong> {{ t(project.role) }}</p>
              <ul class="tag-list">
                <li v-for="item in project.stack" :key="item">{{ item }}</li>
              </ul>
            </details>
            <div class="project-links">
              <a v-if="project.sourceUrl" class="text-link" :href="project.sourceUrl" target="_blank" rel="noopener noreferrer">{{ copy.source }} ↗</a>
              <a v-if="project.liveUrl" class="text-link" :href="project.liveUrl" target="_blank" rel="noopener noreferrer">{{ copy.live }} ↗</a>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.portfolio {
  --focus-ring: #9db7ff;
  background: var(--console-bg);
}

.portfolio :deep(.section-heading h2),
.portfolio .archive-heading h2 {
  color: var(--white);
}

.portfolio .section-heading__copy {
  margin-top: 25px;
  color: #98a2b2;
}

.portfolio .eyebrow {
  color: #7d9fff;
}

.upstream-ledger {
  margin-top: 18px;
  padding: 76px 0 2px;
  border-top: 1px solid #303744;
}

.upstream-ledger__heading {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(280px, 0.9fr);
  gap: 48px;
  align-items: end;
  margin-bottom: 30px;
}

.upstream-ledger__heading .eyebrow {
  color: #8ed5ff;
}

.upstream-ledger__heading h2 {
  max-width: 720px;
  margin: 16px 0 0;
  color: var(--white);
  font-size: clamp(2.2rem, 4.4vw, 4.35rem);
  line-height: 0.96;
}

.upstream-ledger__heading > div:last-child > p {
  max-width: 470px;
  margin: 0;
  color: #98a5b6;
  font-size: 0.94rem;
}

.upstream-ledger__heading > div:last-child > span {
  display: block;
  margin-top: 14px;
  color: #a4b1c6;
  font-family: var(--mono);
  font-size: 0.62rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.upstream-ledger__rail {
  display: grid;
  grid-template-columns: minmax(152px, 0.48fr) repeat(2, 1fr);
  overflow: hidden;
  border: 1px solid #303744;
  background: linear-gradient(135deg, rgba(62, 138, 219, 0.11), #10161f 48%);
}

.upstream-ledger__total,
.upstream-entry {
  position: relative;
  min-height: 256px;
  margin: 0;
  padding: 28px;
}

.upstream-ledger__total {
  display: flex;
  flex-direction: column;
  justify-content: end;
  border-right: 1px solid #303744;
  background: rgba(7, 12, 19, 0.42);
}

.upstream-ledger__total::before {
  position: absolute;
  top: 27px;
  left: 28px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #8ed5ff;
  box-shadow: 0 0 0 7px rgba(142, 213, 255, 0.1), 0 0 32px rgba(142, 213, 255, 0.5);
  content: '';
}

.upstream-ledger__total strong {
  color: #f0f7ff;
  font-family: var(--display);
  font-size: clamp(3.4rem, 7vw, 6.4rem);
  line-height: 0.82;
}

.upstream-ledger__total span {
  margin-top: 8px;
  color: #8ed5ff;
  font-family: var(--mono);
  font-size: 0.69rem;
  text-transform: uppercase;
}

.upstream-entry {
  display: flex;
  flex-direction: column;
  border-right: 1px solid #303744;
}

.upstream-entry:last-child {
  border-right: 0;
}

.upstream-entry__topline {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  color: #dbe7f4;
  font-family: var(--mono);
  font-size: 0.68rem;
}

.upstream-entry__topline strong {
  color: #8ed5ff;
  font-weight: 500;
}

.upstream-entry h3 {
  max-width: 310px;
  margin: 42px 0 12px;
  color: var(--white);
  font-size: clamp(1.2rem, 2vw, 1.7rem);
  line-height: 1.05;
}

.upstream-entry p {
  max-width: 340px;
  margin: 0;
  color: #8f9cad;
  font-size: 0.85rem;
}

.upstream-entry a {
  margin-top: auto;
  padding-top: 16px;
  min-height: 44px;
  color: #dce9f8;
  font-family: var(--mono);
  font-size: 0.75rem;
  text-underline-offset: 4px;
}

.upstream-entry a:hover {
  color: #8ed5ff;
}

.archive-heading {
  display: grid;
  grid-template-columns: 0.65fr 1.35fr;
  gap: 48px;
  align-items: end;
  padding-top: 118px;
  margin-bottom: 42px;
}

.archive-heading h2 {
  margin: 0;
  font-size: clamp(2.3rem, 4.8vw, 4.5rem);
  line-height: 0.98;
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: clamp(20px, 3.5vw, 48px);
  align-items: start;
}

.project-card {
  min-width: 0;
}

.project-card--featured {
  display: grid;
  grid-column: span 2;
  grid-template-columns: minmax(0, 1.22fr) minmax(320px, 0.78fr);
  align-items: center;
  background: #11161e;
  border: 1px solid #303744;
  border-radius: 12px;
}

.project-card--featured .project-image {
  margin: clamp(12px, 1.5vw, 20px);
  aspect-ratio: 1450 / 690;
  width: auto;
}

.project-card--featured .project-content {
  padding: clamp(20px, 2.5vw, 34px);
}

.project-card--featured .project-content h3 {
  font-size: clamp(2rem, 3.4vw, 3.5rem);
  line-height: 0.97;
}

.project-image {
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 10px;
  background: #11161e;
  overflow: hidden;
}

.project-content {
  padding-top: 22px;
}

.project-content .mono-label {
  display: flex;
  justify-content: space-between;
  gap: 20px;
  letter-spacing: .035em;
  margin-bottom: 12px;
  color: #9db7ff;
}

.project-content .mono-label span:last-child { white-space: nowrap; color: #a4b1c6; }

.project-content h3 {
  margin-bottom: 10px;
  color: var(--white);
  font-size: clamp(1.75rem, 2.65vw, 2.3rem);
  line-height: 1.1;
}

.project-content > p:not(.mono-label) {
  color: #aab7c9;
  font-size: 0.96rem;
}

.project-content details {
  color: #aab7c9;
  border-top: 1px solid #303744;
  font-size: .9rem;
}

.project-content summary {
  min-height: 44px;
  padding: 12px 0;
  font: 12px/1.5 var(--mono);
  cursor: pointer;
}
.project-content summary:is(:hover, :focus-visible) { color: #9db7ff; }

.project-role strong {
  color: #ccd4df;
  font-weight: 500;
}

.portfolio .tag-list li {
  border-color: #36404e;
  color: #8f9aac;
  background: #161d27;
}

.project-links {
  display: flex;
  gap: 20px;
  margin-top: 4px;
}

.project-links .text-link {
  min-height: 44px;
  color: #dde5ef;
}

.project-links .text-link:hover {
  color: #7d9fff;
}

@media (max-width: 850px) {
  .upstream-ledger__heading {
    grid-template-columns: 1fr;
    gap: 22px;
  }

  .upstream-ledger__rail {
    grid-template-columns: minmax(130px, 0.5fr) 1fr 1fr;
  }

  .upstream-ledger__total,
  .upstream-entry {
    min-height: 232px;
    padding: 22px;
  }

  .upstream-ledger__total::before {
    top: 21px;
    left: 22px;
  }

  .archive-heading {
    grid-template-columns: 1fr;
    gap: 22px;
  }

  .project-grid {
    grid-template-columns: 1fr;
  }

  .project-card--featured {
    grid-column: auto;
    grid-template-columns: 1fr;
  }

}

@media (max-width: 560px) {
  .upstream-ledger {
    padding-top: 60px;
  }

  .upstream-ledger__rail {
    grid-template-columns: 1fr;
  }

  .upstream-ledger__total,
  .upstream-entry {
    min-height: auto;
    border-right: 0;
    border-bottom: 1px solid #303744;
  }

  .upstream-entry:last-child {
    border-bottom: 0;
  }

  .upstream-entry h3 {
    margin-top: 30px;
  }

}
</style>
