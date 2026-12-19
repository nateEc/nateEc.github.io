<script setup lang="ts">
import { computed, onMounted, ref, watch, watchEffect } from 'vue'
import SignalDesk from '../components/SignalDesk.vue'
import { useLanguage } from '../composables/useLanguage'
import { setPageMeta } from '../composables/usePageMeta'

type NewsItem = {
  title: string
  summary: string
  titleZh?: string
  summaryZh?: string
  url: string
  source: string
  score?: number
  reasons?: string[]
  published?: string
}

type NewsSection = {
  name: string
  source: string
  items: NewsItem[]
}

type NewsPayload = {
  updatedAt: string
  date: string
  sections: NewsSection[]
}

type RankedNewsItem = NewsItem & {
  sectionName: string
  sectionSource: string
}

const { currentLanguage } = useLanguage()
const activeSource = ref('all')
const status = ref<'loading' | 'ready' | 'empty' | 'error'>('loading')
const payload = ref<NewsPayload>({ updatedAt: '', date: '', sections: [] })

const copy = computed(() => currentLanguage.value === 'zh'
  ? {
      intro: '每天从 Hacker News 和 TechCrunch 各选 8 篇，按讨论热度和工程相关性排序。',
      updated: '生成时间',
      cadence: '每日 · 北京时间',
      sources: '信息源',
      signals: '篇报道',
      trace: '热度曲线',
      traceHint: '按得分排列 · 选择节点查看原文',
      filter: '按来源筛选',
      all: '全部',
      lead: '头条',
      feed: '新闻速览',
      score: '趋势',
      why: '入选依据',
      open: '阅读原文',
      sourcePage: '查看来源',
      method: '筛选方法',
      methodTitle: '这些报道如何排序？',
      methodBody: '每天汇总 Hacker News 与 TechCrunch 各 8 条，保留原文链接、发布时间与趋势依据，并提供中英文阅读。分数用于建立阅读顺序，不替代事实核验。',
      methodTags: ['时效性', '讨论热度', '工程相关性'],
      loading: '正在读取最新信号…',
      empty: '最新快照里还没有可展示的信号。',
      error: '新闻快照暂时不可用。',
      retry: '重新读取',
    }
  : {
      intro: 'Eight stories each from Hacker News and TechCrunch, ranked by discussion and relevance to engineers.',
      updated: 'Generated',
      cadence: 'Daily · Beijing time',
      sources: 'sources',
      signals: 'signals',
      trace: 'Story scores',
      traceHint: 'Select a point to preview',
      filter: 'Filter by source',
      all: 'All',
      lead: 'Top story',
      feed: 'Headlines',
      score: 'trend',
      why: 'Why it surfaced',
      open: 'Read original',
      sourcePage: 'Open source',
      method: 'Selection method',
      methodTitle: 'How are stories ranked?',
      methodBody: 'Eight stories from Hacker News and eight from TechCrunch, available in English and Chinese with original links, publication times, and ranking evidence. The score sets an order; it does not replace verification.',
      methodTags: ['Recency', 'Discussion', 'Engineering relevance'],
      loading: 'Reading the latest signals…',
      empty: 'The latest snapshot has no displayable signals yet.',
      error: 'The news snapshot is temporarily unavailable.',
      retry: 'Read again',
    })

watchEffect(() => {
  setPageMeta(currentLanguage.value === 'zh'
    ? {
        title: 'Tech Signal — Nathan Shan 的每日科技情报',
        description: 'Nathan Shan 每日筛选的 AI、开发者工具与科技产业信号，保留来源、趋势依据与原文链接。',
      }
    : {
        title: 'Tech Signal — Nathan Shan’s daily technology brief',
        description: 'A daily, source-linked signal desk covering AI, developer tools, and the technology business.',
      })
})

const safeHttpsUrl = (value: unknown) => {
  if (typeof value !== 'string') return ''
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' ? parsed.toString() : ''
  } catch {
    return ''
  }
}

const normalizePayload = (data: unknown): NewsPayload => {
  if (!data || typeof data !== 'object') return { updatedAt: '', date: '', sections: [] }
  const record = data as Record<string, unknown>
  const rawSections = Array.isArray(record.sections) ? record.sections : []
  const sections = rawSections.flatMap((rawSection): NewsSection[] => {
    if (!rawSection || typeof rawSection !== 'object') return []
    const section = rawSection as Record<string, unknown>
    const name = typeof section.name === 'string' ? section.name.trim() : ''
    if (!name) return []

    const items = (Array.isArray(section.items) ? section.items : []).flatMap((rawItem): NewsItem[] => {
      if (!rawItem || typeof rawItem !== 'object') return []
      const item = rawItem as Record<string, unknown>
      const title = typeof item.title === 'string' ? item.title.trim() : ''
      const url = safeHttpsUrl(item.url)
      if (!title || !url) return []
      return [{
        title,
        url,
        summary: typeof item.summary === 'string' ? item.summary.trim() : '',
        titleZh: typeof item.titleZh === 'string' ? item.titleZh.trim() : '',
        summaryZh: typeof item.summaryZh === 'string' ? item.summaryZh.trim() : '',
        source: typeof item.source === 'string' ? item.source.trim() : name,
        score: typeof item.score === 'number' && Number.isFinite(item.score) ? item.score : undefined,
        reasons: Array.isArray(item.reasons)
          ? item.reasons.filter((reason): reason is string => typeof reason === 'string' && reason.trim().length > 0)
          : [],
        published: typeof item.published === 'string' ? item.published : '',
      }]
    })

    return [{
      name,
      source: safeHttpsUrl(section.source),
      items,
    }]
  })

  return {
    updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : '',
    date: typeof record.date === 'string' ? record.date : '',
    sections,
  }
}

const loadNews = async () => {
  status.value = 'loading'
  try {
    const response = await fetch('/tech-news/latest.json', { cache: 'no-store' })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    payload.value = normalizePayload(await response.json())
    status.value = payload.value.sections.some((section) => section.items.length) ? 'ready' : 'empty'
  } catch {
    status.value = 'error'
  }
}

onMounted(loadNews)

const allItems = computed<RankedNewsItem[]>(() => payload.value.sections
  .flatMap((section) => section.items.map((item) => ({
    ...item,
    title: currentLanguage.value === 'zh' && item.titleZh ? item.titleZh : item.title,
    summary: currentLanguage.value === 'zh' && item.summaryZh ? item.summaryZh : item.summary,
    sectionName: section.name,
    sectionSource: section.source,
  })))
  .sort((left, right) => (right.score ?? 0) - (left.score ?? 0)))

const filteredItems = computed(() => activeSource.value === 'all'
  ? allItems.value
  : allItems.value.filter((item) => item.sectionName === activeSource.value))

const leadItem = computed(() => filteredItems.value[0])
const streamItems = computed(() => filteredItems.value.slice(1))
const traceItems = computed(() => filteredItems.value.slice(0, 8))
const maxScore = computed(() => Math.max(...allItems.value.map((item) => item.score ?? 0), 1))
const activePoint = ref(0)
const selectedItem = computed(() => traceItems.value[activePoint.value])
watch(activeSource, () => { activePoint.value = 0 })

// Give each rank a full-width hit area; the polyline runs through column centers.
const trace = computed(() => {
  const scores = traceItems.value.map((item) => item.score ?? 0)
  const top = Math.max(...scores)
  const bottom = Math.min(...scores)
  return scores.map((score, index) => ({
    x: ((index + 0.5) / scores.length) * 100,
    y: top === bottom ? 50 : 12 + 76 * (top - score) / (top - bottom),
  }))
})
const tracePoints = computed(() => trace.value.map(({ x, y }) => `${x},${y}`).join(' '))

const displayDate = (value?: string, withTime = false) => {
  if (!value) return '—'
  const isoDate = value.match(/^\d{4}-\d{2}-\d{2}/)?.[0]
  if (!isoDate) return value
  const parsed = new Date(withTime ? value.replace(/…$/, '') : `${isoDate}T00:00:00+08:00`)
  if (Number.isNaN(parsed.getTime())) return isoDate
  return new Intl.DateTimeFormat(currentLanguage.value === 'zh' ? 'zh-CN' : 'en-US', {
    timeZone: 'Asia/Shanghai',
    month: 'short',
    day: '2-digit',
    ...(withTime ? { hour: '2-digit', minute: '2-digit', hour12: false } : {}),
  }).format(parsed)
}

const todayInBeijing = () => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date())

const isFresh = computed(() => payload.value.date === todayInBeijing())
const scoreWidth = (score?: number) => `${Math.max(0, Math.min(100, ((score ?? 0) / maxScore.value) * 100))}%`
const itemReasons = (item: NewsItem) => item.reasons?.map((reason) => {
  if (currentLanguage.value === 'zh') return reason
  if (reason.startsWith('HN分数')) return reason.replace('HN分数', 'HN score ')
  if (reason.startsWith('讨论量')) return reason.replace('讨论量', 'comments ')
  return ({ 人工智能: 'AI', 大模型: 'LLM', 模型: 'model', 监管: 'regulation', 安全: 'security',
    安全性: 'safety', 漏洞: 'vulnerability', 隐私: 'privacy', 开源: 'open source',
    融资: 'funding', 投资: 'investment', 上市: 'IPO', 收购: 'acquisition',
    创业: 'startup', 产品: 'product', 基础设施: 'infrastructure' } as Record<string, string>)[reason] ?? reason
}).join(' · ') ?? ''
</script>

<template>
  <main class="signal-page">
    <SignalDesk
      :intro="copy.intro" :date="payload.date" :date-label="displayDate(payload.date)"
      :ready="status === 'ready'" :fresh="isFresh"
      :facts="[
        { label: copy.sources, value: payload.sections.length },
        { label: copy.signals, value: allItems.length },
        { label: copy.cadence, value: '11:30' },
      ]"
      :chart="copy.trace" :scale="copy.traceHint"
    >
      <div class="trace">
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <linearGradient id="signal-ink" x1="0" x2="0" y1="0" y2="1">
              <stop stop-color="#559aff" stop-opacity=".5" />
              <stop offset="1" stop-color="#2563eb" stop-opacity="0" />
            </linearGradient>
          </defs>
          <polygon v-if="trace.length > 1"
            :points="`${trace[0]?.x},100 ${tracePoints} ${trace[trace.length - 1]?.x},100`"
            fill="url(#signal-ink)" />
          <polyline :points="tracePoints" fill="none" stroke="#80bcff" stroke-width="2"
            vector-effect="non-scaling-stroke" />
        </svg>
        <button v-for="(item, index) in traceItems" :key="item.url"
          type="button" :aria-pressed="index === activePoint"
          :aria-label="`${index + 1}. ${item.title}, ${copy.score}: ${item.score ?? '—'}`"
          @mouseenter="activePoint = index" @focus="activePoint = index" @click="activePoint = index">
          <i :style="{ top: trace[index]?.y + '%' }"></i>
          <span>{{ item.score?.toFixed(2) ?? '—' }}</span>
        </button>
      </div>
      <footer v-if="selectedItem">
        <span>{{ String(activePoint + 1).padStart(2, '0') }} / {{ selectedItem.sectionName }}</span>
        <a :href="selectedItem.url" target="_blank" rel="noopener noreferrer">{{ selectedItem.title }} ↗</a>
      </footer>
    </SignalDesk>

    <section class="signal-feed" aria-labelledby="signal-feed-title">
      <div class="shell signal-feed__shell">
        <aside class="source-rail">
          <div class="source-rail__sticky">
            <p class="mono-label">{{ copy.filter }}</p>
            <nav :aria-label="copy.filter">
              <button
                type="button"
                :class="{ active: activeSource === 'all' }"
                :aria-pressed="activeSource === 'all'"
                @click="activeSource = 'all'"
              >
                <span>{{ copy.all }}</span>
                <b>{{ allItems.length }}</b>
              </button>
              <button
                v-for="section in payload.sections"
                :key="section.name"
                type="button"
                :class="{ active: activeSource === section.name }"
                :aria-pressed="activeSource === section.name"
                @click="activeSource = section.name"
              >
                <span>{{ section.name }}</span>
                <b>{{ section.items.length }}</b>
              </button>
            </nav>

            <div class="source-rail__note">
              <p>{{ copy.updated }}</p>
              <time :datetime="payload.updatedAt">{{ displayDate(payload.updatedAt, true) }}</time>
            </div>
          </div>
        </aside>

        <div class="signal-river">
          <div class="signal-river__heading">
            <h2 id="signal-feed-title" aria-live="polite">{{ activeSource === 'all' ? copy.feed : activeSource }}</h2>
          </div>

          <div v-if="status === 'loading'" class="signal-state" role="status">{{ copy.loading }}</div>
          <div v-else-if="status === 'empty'" class="signal-state">{{ copy.empty }}</div>
          <div v-else-if="status === 'error'" class="signal-state signal-state--error" role="alert">
            <p>{{ copy.error }}</p>
            <button type="button" @click="loadNews">{{ copy.retry }}</button>
          </div>

          <template v-else-if="leadItem">
            <article class="lead-signal">
              <div class="lead-signal__copy">
                <div class="signal-meta">
                  <span>{{ copy.lead }}</span>
                  <span>{{ leadItem.sectionName }}</span>
                  <time :datetime="leadItem.published">{{ displayDate(leadItem.published) }}</time>
                </div>
                <h3>
                  <a :href="leadItem.url" target="_blank" rel="noopener noreferrer">{{ leadItem.title }}</a>
                </h3>
                <p>{{ leadItem.summary }}</p>
                <div class="lead-signal__footer">
                  <a :href="leadItem.url" target="_blank" rel="noopener noreferrer">{{ copy.open }} ↗</a>
                  <a
                    v-if="leadItem.sectionSource"
                    :href="leadItem.sectionSource"
                    target="_blank"
                    rel="noopener noreferrer"
                  >{{ copy.sourcePage }} ↗</a>
                </div>
              </div>

              <div class="lead-score" :aria-label="`${copy.score}: ${leadItem.score ?? '—'}`">
                <span>{{ copy.score }}</span>
                <strong>{{ leadItem.score?.toFixed(2) ?? '—' }}</strong>
                <i><b :style="{ width: scoreWidth(leadItem.score) }"></b></i>
                <p v-if="itemReasons(leadItem)">{{ itemReasons(leadItem) }}</p>
              </div>
            </article>

            <div class="signal-list">
              <article v-for="(item, index) in streamItems" :key="item.url" class="signal-row">
                <div class="signal-row__index">
                  <b>{{ String(index + 2).padStart(2, '0') }}</b>
                  <span>{{ item.sectionName }}</span>
                  <time :datetime="item.published">{{ displayDate(item.published) }}</time>
                </div>

                <div class="signal-row__copy">
                  <h3><a :href="item.url" target="_blank" rel="noopener noreferrer">{{ item.title }}</a></h3>
                  <p>{{ item.summary }}</p>
                  <p v-if="itemReasons(item)" class="signal-reasons"><span>{{ copy.why }}</span>{{ itemReasons(item) }}</p>
                </div>

                <a class="signal-row__score" :href="item.url" target="_blank" rel="noopener noreferrer" :aria-label="`${copy.open}: ${item.title}`">
                  <span>{{ copy.score }}</span>
                  <strong>{{ item.score?.toFixed(2) ?? '—' }}</strong>
                  <i><b :style="{ width: scoreWidth(item.score) }"></b></i>
                  <em aria-hidden="true">↗</em>
                </a>
              </article>
            </div>
          </template>
        </div>
      </div>
    </section>

    <section class="signal-method" aria-labelledby="signal-method-title">
      <div class="shell signal-method__grid">
        <p class="mono-label">{{ copy.method }}</p>
        <div>
          <h2 id="signal-method-title">{{ copy.methodTitle }}</h2>
          <p>{{ copy.methodBody }}</p>
          <ul>
            <li v-for="tag in copy.methodTags" :key="tag">{{ tag }}</li>
          </ul>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
.signal-page {
  overflow-wrap: anywhere;
}

.trace {
  position: relative;
  display: flex;
  height: 114px;
  margin-bottom: 32px;
  background: linear-gradient(#ffffff19 1px, transparent 1px) 0 0 / 100% 25%;
}
.trace svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  animation: trace-draw 800ms cubic-bezier(.22,.68,.3,1) both;
}
@keyframes trace-draw {
  from { clip-path: inset(0 100% 0 0); }
  to { clip-path: inset(0); }
}
.trace button {
  flex: 1;
  background-image: linear-gradient(#ffffff15, #ffffff15);
  background-size: 1px 100%;
  background-repeat: no-repeat;
  background-position: center;
}
.trace button i {
  position: absolute;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: var(--ice);
  box-shadow: 0 0 0 2px #153759;
  transition: box-shadow 160ms ease, top 250ms ease;
}
.trace button[aria-pressed="true"] i {
  background: white;
  box-shadow: 0 0 0 5px #579bff77, 0 0 19px 6px #408dff88;
}
.trace button span {
  position: absolute;
  top: calc(100% + 6px);
  left: 50%;
  white-space: nowrap;
  transform: translateX(-50%);
}
@media (max-width: 400px) {
  .trace button span { font-size: 0.67rem; }
}

.signal-feed {
  border-top: 1px solid var(--line);
  background: var(--surface);
}

.signal-feed__shell {
  display: grid;
  grid-template-columns: minmax(205px, 0.42fr) minmax(0, 1.58fr);
  gap: clamp(36px, 5vw, 76px);
}

.source-rail {
  position: relative;
  border-right: 1px solid var(--line);
}

.source-rail__sticky {
  position: sticky;
  top: 96px;
  padding: 42px 26px 42px 0;
}

.source-rail .mono-label,
.signal-method .mono-label {
  color: var(--blue);
}

.source-rail nav {
  display: grid;
  margin-top: 25px;
  border-top: 1px solid var(--line-strong);
}

.source-rail button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  width: 100%;
  padding: 13px 0;
  border: 0;
  border-bottom: 1px solid var(--line);
  color: var(--muted);
  background: transparent;
  cursor: pointer;
  font-family: var(--mono);
  font-size: 0.7rem;
  text-align: left;
}

.source-rail button b {
  min-width: 28px;
  color: var(--muted);
  font-weight: 500;
  text-align: right;
}

.source-rail button:hover,
.source-rail button.active {
  color: var(--blue);
}

.source-rail button.active span::before {
  display: inline-block;
  width: 7px;
  height: 7px;
  margin-right: 9px;
  border-radius: 50%;
  background: currentColor;
  content: '';
}

.source-rail__note {
  display: grid;
  gap: 4px;
  margin-top: 48px;
  color: var(--muted);
  font-family: var(--mono);
  font-size: 0.74rem;
}

.source-rail__note p {
  margin: 0;
  color: var(--muted);
  text-transform: uppercase;
}

.source-rail__note time {
  color: var(--ink);
}

.signal-river {
  min-width: 0;
  padding: 42px 0 82px;
}

.signal-river__heading {
  margin-bottom: 22px;
}

.signal-river__heading h2 {
  margin: 0;
  font-size: clamp(2rem, 3vw, 2.5rem);
  line-height: 1;
}

.signal-state {
  padding: 32px;
  border: 1px dashed var(--line-strong);
  color: var(--muted);
  font-family: var(--mono);
  font-size: 0.78rem;
}

.signal-state p {
  margin-bottom: 18px;
}

.signal-state button {
  min-height: 44px;
  padding: 8px 12px;
  border: 1px solid var(--ink);
  color: var(--surface);
  background: var(--ink);
  cursor: pointer;
  font-family: var(--mono);
  font-size: 0.7rem;
}

.lead-signal {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 190px;
  border-top: 2px solid var(--blue);
  border-bottom: 1px solid var(--line-strong);
  background: linear-gradient(135deg, var(--blue-soft), transparent 58%);
}

.lead-signal__copy {
  padding: clamp(22px, 2.5vw, 34px);
}

.signal-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 9px 16px;
  margin-bottom: 22px;
  color: var(--muted);
  font-family: var(--mono);
  font-size: 0.74rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.signal-meta span:first-child {
  color: var(--blue);
  font-weight: 600;
}

.lead-signal h3 {
  max-width: 760px;
  margin-bottom: 20px;
  font-size: clamp(1.75rem, 2.8vw, 2.6rem);
  line-height: 1.15;
}

.lead-signal h3 a,
.signal-row h3 a {
  text-decoration: none;
}

.lead-signal h3 a:hover,
.signal-row h3 a:hover {
  color: var(--blue);
}

.lead-signal__copy > p {
  max-width: 740px;
  margin-bottom: 28px;
  color: var(--muted);
}

.lead-signal__footer {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.lead-signal__footer a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: var(--ink);
  font-family: var(--mono);
  font-size: 0.7rem;
  font-weight: 600;
  text-underline-offset: 4px;
}

.lead-signal__footer a:hover {
  color: var(--blue);
}

.lead-score {
  display: grid;
  align-content: start;
  padding: 34px 24px;
  border-left: 1px solid var(--line);
}

.lead-score > span,
.signal-row__score > span {
  color: var(--muted);
  font-family: var(--mono);
  font-size: 0.74rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.lead-score strong {
  margin: 7px 0 16px;
  color: var(--blue);
  font-family: var(--display);
  font-size: 3.35rem;
  line-height: 1;
}

.lead-score i,
.signal-row__score i {
  display: block;
  height: 3px;
  background: var(--line);
}

.lead-score i b,
.signal-row__score i b {
  display: block;
  height: 100%;
  background: var(--blue);
}

.lead-score p {
  margin: 18px 0 0;
  color: var(--muted);
  font-family: var(--mono);
  font-size: 0.74rem;
  line-height: 1.55;
}

.signal-list {
  border-bottom: 1px solid var(--line-strong);
}

.signal-row {
  display: grid;
  grid-template-columns: 102px minmax(0, 1fr) 100px;
  gap: 24px;
  padding: 33px 0;
  border-bottom: 1px solid var(--line);
}

.signal-row:last-child {
  border-bottom: 0;
}

.signal-row__index {
  display: grid;
  align-content: start;
  gap: 7px;
  font-family: var(--mono);
}

.signal-row__index b {
  color: var(--blue);
  font-size: 1.35rem;
  line-height: 1;
}

.signal-row__index span,
.signal-row__index time {
  color: var(--muted);
  font-size: 0.74rem;
}

.signal-row__copy h3 {
  margin-bottom: 12px;
  font-size: clamp(1.18rem, 2vw, 1.55rem);
  line-height: 1.18;
}

.signal-row__copy > p:not(.signal-reasons) {
  margin: 0;
  color: var(--muted);
  font-size: 1rem;
  line-height: 1.65;
}

.signal-reasons {
  margin: 14px 0 0;
  color: var(--muted);
  font-family: var(--mono);
  font-size: 0.74rem;
}

.signal-reasons span {
  margin-right: 10px;
  color: var(--blue);
  font-weight: 600;
}

.signal-row__score {
  display: grid;
  align-content: start;
  gap: 8px;
  color: var(--ink);
  text-decoration: none;
}

.signal-row__score strong {
  font-family: var(--display);
  font-size: 1.45rem;
  line-height: 1;
}

.signal-row__score em {
  justify-self: end;
  margin-top: 7px;
  color: var(--muted);
  font-style: normal;
  transition: color 150ms ease, transform 150ms ease;
}

.signal-row__score:hover em {
  color: var(--blue);
  transform: translate(3px, -3px);
}

.signal-method {
  padding: 88px 0 96px;
  border-top: 1px solid var(--line);
  background: var(--paper-deep);
}

.signal-method__grid {
  display: grid;
  grid-template-columns: minmax(200px, 0.42fr) minmax(0, 1.58fr);
  gap: clamp(36px, 5vw, 76px);
}

.signal-method h2 {
  max-width: 780px;
  margin-bottom: 20px;
  font-size: clamp(2rem, 4vw, 4rem);
  line-height: 1.02;
}

.signal-method div > p {
  max-width: 720px;
  color: var(--muted);
}

.signal-method ul {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0;
  margin: 30px 0 0;
  list-style: none;
}

.signal-method li {
  padding: 7px 10px;
  border: 1px solid var(--line-strong);
  color: var(--muted);
  background: var(--surface-soft);
  font-family: var(--mono);
  font-size: 0.74rem;
}

@media (max-width: 960px) {
  .signal-feed__shell,
  .signal-method__grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
  }
  .source-rail { border: none; }
  .source-rail__sticky { position: static; padding: 0; }
  .source-rail .mono-label, .source-rail__note { display: none; }
  .source-rail nav {
    grid-template-columns: auto 1fr 1fr;
    gap: 6px;
    margin: 0;
    border-top: 0;
  }
  .source-rail button {
    justify-content: center;
    gap: 8px;
    padding: 12px 4px;
    min-height: 52px;
    font: 500 0.82rem var(--body);
    border-width: 2px;
  }
  .source-rail button.active { border-color: currentColor; }
  .source-rail button.active span::before { display: none; }
  .source-rail button b { min-width: 0; }
  .signal-river { padding-block: 24px 52px; }
  .signal-river__heading { margin: 0 0 16px; }
  .signal-river__heading h2 { font-size: 1.75rem; }
  .signal-method { padding: 48px 0; }
}

@media (max-width: 720px) {
  .lead-signal {
    grid-template-columns: minmax(0, 1fr);
  }
  .lead-signal__copy { padding: 22px 16px 8px; }
  .lead-signal__copy > p { margin-bottom: 12px; }
  .lead-signal h3 { font-size: 1.55rem; line-height: 1.18; margin-bottom: 14px; }
  .lead-signal__footer { gap: 0 18px; }
  .signal-meta { margin-bottom: 14px; }
  .lead-score {
    grid-template-columns: auto auto minmax(0, 1fr);
    align-items: center;
    gap: 6px 12px;
    padding: 16px;
    border-top: 1px solid var(--line);
    border-left: 0;
  }
  .lead-score strong { margin: 0; font-size: 1.25rem; }
  .lead-score p { grid-column: 1 / -1; margin: 0; }
  .signal-row {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    padding: 24px 0 14px;
  }
  .signal-row__index { display: flex; align-items: center; gap: 14px; }
  .signal-row__index time { margin-left: auto; }
  .signal-row__copy h3 { font-size: 1.25rem; line-height: 1.3; }
  .signal-row__copy > p:not(.signal-reasons) { font-size: 0.94rem; }
  .signal-row__score {
    grid-template-columns: auto auto minmax(0, 1fr) auto;
    align-items: center;
    min-height: 44px;
    gap: 12px;
  }
  .signal-row__score strong { font-size: 1.1rem; }
  .signal-row__score em { margin: 0; }
}
@media (max-width: 400px) {
  .source-rail button b { display: none; }
}
</style>
