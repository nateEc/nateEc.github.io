<script setup lang="ts">
import { computed } from 'vue'
import { useLanguage } from '../composables/useLanguage'

const { currentLanguage } = useLanguage()

type LocalizedText = { en: string; zh: string }

const posts = [
  {
    number: '06',
    date: '2026.12.17',
    category: { en: 'Real-time agents · Chinese', zh: '实时 Agent · 中文' },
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
    number: '05',
    date: '2026.10.23',
    category: { en: 'Collected reading · Chinese', zh: '精选阅读 · 中文' },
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
    number: '01',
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
    number: '02',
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
    number: '03',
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
    number: '04',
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
]

const copy = computed(() => currentLanguage.value === 'zh'
  ? {
      kicker: '技术笔记',
      title: '把思考留成可复用的系统图。',
      subtitle: '关于 Agent 架构、Harness 评估、Skill 学习与协议演进的技术笔记，以及精选行业阅读。',
      read: '阅读笔记',
      readExternal: '在掘金阅读',
    }
  : {
      kicker: 'Technical notes',
      title: 'Leave the thinking as a reusable system map.',
      subtitle: 'Technical notes on agent architecture, harness evaluation, skill learning, and protocol evolution, alongside selected industry reading.',
      read: 'Read note',
      readExternal: 'Read on Juejin',
    })

const t = (text: LocalizedText) => text[currentLanguage.value]
</script>

<template>
  <section id="blog" class="section blog" aria-labelledby="blog-title">
    <div class="shell">
      <div class="section-heading">
        <p class="eyebrow">{{ copy.kicker }}</p>
        <div>
          <h2 id="blog-title">{{ copy.title }}</h2>
          <p class="section-heading__copy">{{ copy.subtitle }}</p>
        </div>
      </div>

      <div class="post-list">
        <article v-for="post in posts" :key="post.href">
          <div class="post-index">{{ post.number }}</div>
          <div class="post-meta">
            <span>{{ t(post.category) }}</span>
            <time>{{ post.date }}</time>
          </div>
          <div class="post-copy">
            <h3>{{ t(post.title) }}</h3>
            <p>{{ t(post.summary) }}</p>
            <ul class="tag-list">
              <li v-for="tag in post.tags" :key="tag">{{ tag }}</li>
            </ul>
          </div>
          <a
            class="post-link"
            :href="post.href"
            :target="post.external ? '_blank' : undefined"
            :rel="post.external ? 'noopener noreferrer' : undefined"
            :aria-label="`${post.external ? copy.readExternal : copy.read}: ${t(post.title)}`"
          >
            {{ post.external ? copy.readExternal : copy.read }} <span aria-hidden="true">↗</span>
          </a>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.blog {
  background: var(--section-tint);
}

.section-heading__copy {
  margin-top: 24px;
}

.post-list {
  border-top: 1px solid var(--line-strong);
}

.post-list article {
  display: grid;
  grid-template-columns: 50px 145px minmax(0, 1fr) 110px;
  gap: 25px;
  align-items: start;
  padding: 34px 0;
  border-bottom: 1px solid var(--line-strong);
}

.post-index,
.post-meta,
.post-link {
  font-family: var(--mono);
  font-size: 0.66rem;
}

.post-index {
  color: var(--blue);
}

.post-meta {
  display: grid;
  gap: 6px;
  color: var(--teal);
  text-transform: uppercase;
}

.post-meta time {
  color: var(--quiet);
}

.post-copy h3 {
  margin-bottom: 10px;
  font-size: clamp(1.45rem, 2.5vw, 2.2rem);
}

.post-copy > p {
  max-width: 690px;
  margin-bottom: 19px;
  color: var(--muted);
}

.post-link {
  display: flex;
  justify-content: space-between;
  color: var(--ink);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 5px;
}

.post-link:hover {
  color: var(--blue);
}

@media (max-width: 760px) {
  .post-list article {
    grid-template-columns: 28px 1fr;
    gap: 14px;
  }

  .post-meta,
  .post-copy,
  .post-link {
    grid-column: 2;
  }

  .post-link {
    width: max-content;
    gap: 12px;
  }
}
</style>
