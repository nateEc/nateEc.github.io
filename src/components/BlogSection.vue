<script setup lang="ts">
import { computed } from 'vue'
import { useLanguage } from '../composables/useLanguage'

const { currentLanguage } = useLanguage()

type LocalizedText = { en: string; zh: string }

const posts = [
  {
    date: '2026.12.17',
    category: { en: 'Real-time agents', zh: '实时 Agent' },
    title: {
      en: 'What Skydive Teaches Us About Interruptible Agents',
      zh: 'Skydive：一个实时桌面 Agent，怎样在你改口时停得下来？',
    },
    summary: {
      en: 'Why continuous observation, small actions, and a clear commit boundary matter more than cursor speed alone. Includes a worked token-latency example and an interruption test plan.',
      zh: '从连续观察、轻量动作到执行前的最后一道检查：拆解实时桌面 Agent 怎样跟上用户改口，以及该用什么指标验证它真的停住了。',
    },
    tags: ['Agent Harness', 'Computer Use', 'Latency'],
    href: '/blog/skydive-realtime-agent.html',
  },
  {
    date: '2026.10.23',
    category: { en: 'Collected reading', zh: '精选阅读' },
    title: {
      en: 'Vercel’s CEO on an Internet Rebuilt for AI Agents',
      zh: 'Vercel CEO：60% 的部署已来自 Agent，互联网正在为 AI 重做一遍',
    },
    summary: {
      en: 'A Chinese interview commentary credited to 深思圈, exploring agent-driven deployments, software and data, security boundaries, model routing, and the changing role of engineers. Collected on October 23, 2026.',
      zh: '收录「深思圈」对 Guillermo Rauch 访谈的解读：从 Agent 部署和软件形态，到安全边界、模型路由，以及工程师如何理解系统、设定边界并承担责任。',
    },
    tags: ['Agent Engineering', 'Vercel', 'Industry Reading'],
    href: '/blog/vercel-agent-internet.html',
  },
  {
    date: '2026.06.24',
    category: { en: 'Agent architecture', zh: 'Agent 架构' },
    title: { en: 'AI Harness Dimension Summary', zh: 'AI Harness 维度摘要' },
    summary: {
      en: 'A compact analysis of agent-harness scenarios, the six-dimension model, ETCLOVG, and why assurance layers matter in real deployments.',
      zh: '围绕 Agent Harness 场景、六维模型、ETCLOVG 七层框架，以及真实部署中保障层为何重要的摘要。',
    },
    tags: ['Harness', 'ETCLOVG', 'Agent Eval'],
    href: '/blog/ai-harness-summary.html',
  },
  {
    date: '2026.06.25',
    category: { en: 'Product policy', zh: '产品策略' },
    title: { en: 'Skill Sedimentation Strategy', zh: 'Skill 沉淀策略调整' },
    summary: {
      en: 'Separating complex execution from reusable methods, with gates for uncertainty and safer candidate collection.',
      zh: '讨论如何区分复杂执行和可复用方法，并通过不确定性 Gate 与候选聚合重构沉淀路径。',
    },
    tags: ['Skill', 'Policy Gate', 'Candidate'],
    href: '/blog/skill-sedimentation-strategy.html',
  },
  {
    date: '2026.06.29',
    category: { en: 'Runtime design', zh: '运行时设计' },
    title: { en: 'Skill Sedimentation Algorithm', zh: 'Skill 沉淀算法外显' },
    summary: {
      en: 'A visual map of the HiPilot skill-sedimentation runtime, including policy decisions, observations, candidates, and QA cases.',
      zh: 'HiPilot Skill 沉淀运行时的可视化地图，覆盖策略判定、观察、候选聚合与 QA 用例。',
    },
    tags: ['HiPilot', 'Runtime', 'QA Flow'],
    href: '/blog/skill-sedimentation-algorithm.html',
  },
  {
    date: '2026.08.10',
    category: { en: 'Protocol evolution', zh: '协议演进' },
    title: {
      en: 'MCP’s Real Upgrade: From Stateful Sessions to a Stateless Standard',
      zh: 'MCP 真正的大更新来了：它正在从“老式状态机”变成“无状态标准”',
    },
    summary: {
      en: 'A practical reading of MCP’s latest stable protocol: stateless requests, a revised initialization flow, unified notifications, and what the transition means for servers, SDKs, and platforms.',
      zh: '解读 MCP 最新稳定协议如何转向无状态请求、调整初始化流程、统一通知机制，以及这次变化对 Server、SDK、工具链和平台意味着什么。',
    },
    tags: ['MCP', 'Stateless', 'Protocol'],
    href: 'https://juejin.cn/post/7671947410311184403',
    external: true,
  },
].sort((a, b) => b.date.localeCompare(a.date))

const copy = computed(() => currentLanguage.value === 'zh'
  ? { kicker: '技术笔记', title: '写作与阅读', language: '中文', interrupt: '先别发。', read: '阅读全文', external: '在掘金阅读' }
  : { kicker: 'Field notes', title: 'Writing & reading', language: 'In Chinese', interrupt: 'Don’t send it yet.', read: 'Read article', external: 'Read on Juejin' })

const t = (text: LocalizedText) => text[currentLanguage.value]
</script>

<template>
  <section id="blog" class="section blog" aria-labelledby="blog-title">
    <div class="shell">
      <div class="section-heading">
        <p class="eyebrow">{{ copy.kicker }}</p>
        <h2 id="blog-title">{{ copy.title }}</h2>
      </div>
      <div class="post-list">
        <article v-for="post in posts" :key="post.href" :class="{ 'cover-story': post.href === '/blog/skydive-realtime-agent.html' }">
          <div v-if="post.href === '/blog/skydive-realtime-agent.html'" class="interrupt" aria-hidden="true">
            <svg viewBox="0 0 520 340" fill="none">
              <defs>
                <linearGradient id="sky-trail" x1="0" x2="1" y1="1" y2="0">
                  <stop stop-color="#2563eb" stop-opacity="0"/>
                  <stop offset=".76" stop-color="#9db7ff"/>
                  <stop offset="1" stop-color="white"/>
                </linearGradient>
                <path id="sky-pointer" d="M0 0L17 96L37 70L62 102L76 91L51 59L84 52Z" />
              </defs>
              <g stroke="url(#sky-trail)">
                <path v-for="i in 38" :key="i" :d="`M-30 ${185 + i * 5}Q${118 + i * 4} ${310 + i * 3} 296 130`" stroke-width=".85"/>
              </g>
              <g transform="translate(296 130)" stroke="white">
                <circle v-for="i in 6" :key="i" :r="24 + i * 26" :opacity=".28 / i"/>
                <path d="M0-110v225M-132 0h275" opacity=".42" stroke-dasharray="2 6"/>
                <g class="pointer">
                  <use href="#sky-pointer" v-for="i in 8" :key="i" :transform="`translate(${-i * 13} ${i * 14 - .6 * i * i})`" :opacity="(9-i) / 12" />
                  <use href="#sky-pointer" fill="white" stroke-width="3" stroke-linejoin="round"/>
                </g>
              </g>
            </svg>
            <span>{{ copy.interrupt }}</span>
          </div>
          <div class="post-meta">
            <time :datetime="post.date.replace(/\./g, '-')">{{ post.date }}</time>
            <span>{{ t(post.category) }}</span>
            <span>{{ copy.language }}</span>
          </div>
          <div class="post-copy">
            <h3>
              <a
                :href="post.href"
                :target="post.external ? '_blank' : undefined"
                :rel="post.external ? 'noopener noreferrer' : undefined"
              >{{ t(post.title) }}</a>
            </h3>
            <p>{{ t(post.summary) }}</p>
            <ul>
              <li v-for="tag in post.tags" :key="tag">{{ tag }}</li>
            </ul>
          </div>
          <span class="post-link" aria-hidden="true">
            {{ post.external ? copy.external : copy.read }} <span>{{ post.external ? '↗' : '→' }}</span>
          </span>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.blog { background: var(--section-tint); }
.section-heading .eyebrow { margin-bottom: 4px; }
.section-heading h2 { line-height: 1.06; }
.post-list article {
  position: relative;
  display: grid;
  grid-template-columns: minmax(125px, .6fr) minmax(0, 2fr) auto;
  gap: 24px clamp(24px, 4vw, 72px);
  align-items: start;
  padding: 34px 0;
  border-bottom: 1px solid var(--line);
}
.post-list .cover-story {
  grid-template-columns: 1fr 1.15fr;
  gap: 20px clamp(36px, 5vw, 78px);
  padding: 0 0 50px;
  align-items: center;
  border-bottom-color: var(--line-strong);
}
.cover-story .post-meta { display: flex; flex-wrap: wrap; gap: 6px 16px; align-self: end; }
.cover-story h3 { text-wrap: balance; }
.cover-story .post-link { align-self: start; }
.interrupt {
  grid-row: span 3;
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  background: radial-gradient(ellipse at 65% 50%, #2563eb, #193da4 48%, #0b1b57);
  isolation: isolate;
}
.interrupt svg { display: block; width: 100%; }
.interrupt span {
  position: absolute;
  left: 11%;
  top: 21%;
  color: #0b1b57;
  padding: .55em .95em;
  font: 500 clamp(13px, 1.4vw, 18px) var(--display);
  letter-spacing: -.02em;
  background: white;
  border-radius: 18px 18px 3px 18px;
}
.post-meta, .post-link, .post-copy ul { font: 12px/1.6 var(--mono); }
.post-meta { display: grid; gap: 5px; color: var(--muted); }
.post-meta time { color: var(--blue); }
.post-copy h3 {
  margin-bottom: 10px;
  font-size: clamp(1.4rem, 2.2vw, 2rem);
  line-height: 1.2;
  transition: color .25s;
}
.cover-story .post-copy h3 { font-size: clamp(1.9rem, 3.4vw, 3.35rem); margin-bottom: 20px; }
.post-copy a { text-decoration: none; }
.post-copy a::after { content: ''; position: absolute; inset: 0; z-index: 1; }
.post-copy a:focus-visible { outline: none; }
.post-copy a:focus-visible::after { outline: 3px solid var(--focus-ring); outline-offset: 4px; }
.post-copy p { max-width: 64ch; margin-bottom: 14px; color: var(--muted); }
.post-copy ul { display: flex; flex-wrap: wrap; gap: 4px 12px; color: var(--muted); padding: 0; margin: 0; list-style: none; }
.post-copy li:not(:last-child)::after { content: '/'; margin-left: 12px; color: var(--line-strong); }
.post-link { display: flex; align-items: center; gap: 12px; color: var(--ink); font-weight: 600; }
.post-link span { font: 22px var(--display); color: var(--blue); transition: translate .25s; }
article:is(:hover,:focus-within) h3 { color: var(--blue); }
article:is(:hover,:focus-within) .post-link span { translate: 5px; }
@media (max-width: 780px) {
  .post-list article { grid-template-columns: minmax(0, 1fr); gap: 14px; padding: 26px 0; }
  .post-list .cover-story { padding-top: 0; gap: 20px; }
  .post-meta { display: flex; flex-wrap: wrap; gap: 5px 16px; }
  .interrupt { grid-row: auto; }
  .interrupt span { font-size: clamp(12px, 3.5vw, 21px); }
}
@media (prefers-reduced-motion: no-preference) {
  .cover-story:is(:hover,:focus-within) .pointer { animation: interrupt .85s cubic-bezier(.2,.7,.4,1); }
  @keyframes interrupt { 0% { translate: -100px 98px; } 70% { translate: 5px -5px; } }
}
</style>
