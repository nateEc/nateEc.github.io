<script setup lang="ts">
import { computed, onMounted, ref, watch, watchEffect } from 'vue'
import SignalDesk from '../components/SignalDesk.vue'
import { useLanguage } from '../composables/useLanguage'
import { setPageMeta } from '../composables/usePageMeta'

type Repository = { rank: number; fullName: string; description: string; language: string; languageColor: string; starsToday: number; totalStars: number; forks: number; url: string }
type Language = { name: string; count: number; share: number; color: string }
type Theme = { name: string; count: number; repositories: string[] }
type RadarPayload = { updatedAt: string; date: string; source: string; repositories: Repository[]; languages: Language[]; themes: Theme[] }

const emptyPayload = (): RadarPayload => ({ updatedAt: '', date: '', source: '', repositories: [], languages: [], themes: [] })
const { currentLanguage } = useLanguage()
const payload = ref<RadarPayload>(emptyPayload())
const status = ref<'loading' | 'ready' | 'empty' | 'error'>('loading')
const language = ref('all')
const activeRepo = ref(0)

const copy = computed(() => currentLanguage.value === 'zh' ? {
  intro: '每天 14:30（北京时间）记录 GitHub Trending 前十名，按语言筛选，比较当天新增的星标。',
  repos: '仓库', stars: '新增星标', languages: '编程语言',
  orbit: '新增星标', orbitHint: '选择柱形查看仓库', updated: '采样时间',
  all: '全部', filter: '按语言筛选', ranking: '热门仓库', open: '查看仓库',
  total: '累计星标', forks: '复刻', today: '新增星标',
  themes: '按主题浏览', themesTitle: '这些仓库在解决什么问题？', source: '查看 GitHub Trending',
  loading: '正在读取趋势数据…', empty: '最近的快照中还没有仓库。', error: '趋势快照暂时不可用。', retry: '重新读取', unknown: '未标注',
} : {
  intro: 'The top ten on GitHub Trending at 14:30 Beijing time each day. Filter by language and compare new stars.',
  repos: 'Repositories', stars: 'New stars', languages: 'Languages',
  orbit: 'New stars by rank', orbitHint: 'Select a bar to preview', updated: 'Sampled',
  all: 'All', filter: 'Filter by language', ranking: 'Trending repositories', open: 'Open repository',
  total: 'Total stars', forks: 'Forks', today: 'New stars',
  themes: 'By topic', themesTitle: 'What are these projects building?', source: 'Open GitHub Trending',
  loading: 'Reading GitHub trends…', empty: 'No trending repositories are available yet.', error: 'The radar snapshot is temporarily unavailable.', retry: 'Read again', unknown: 'Unknown',
})

watchEffect(() => setPageMeta(currentLanguage.value === 'zh' ? {
  title: 'Repository Radar — Nathan Shan 的 GitHub 趋势雷达', description: '每日更新的 GitHub Trending 前十仓库、语言频谱与开发者注意力聚类。',
} : {
  title: 'Repository Radar — Nathan Shan’s GitHub trend watch', description: 'A daily view of GitHub Trending: top repositories, language spectrum, and developer attention clusters.',
}))

const safeUrl = (value: unknown) => {
  if (typeof value !== 'string') return ''
  try { const url = new URL(value); return url.protocol === 'https:' && url.hostname === 'github.com' ? url.toString() : '' } catch { return '' }
}

const normalize = (raw: unknown): RadarPayload => {
  if (!raw || typeof raw !== 'object') return emptyPayload()
  const record = raw as Record<string, unknown>
  const repositories = (Array.isArray(record.repositories) ? record.repositories : []).flatMap((entry): Repository[] => {
    if (!entry || typeof entry !== 'object') return []
    const repo = entry as Record<string, unknown>; const fullName = typeof repo.fullName === 'string' ? repo.fullName.trim() : ''; const url = safeUrl(repo.url)
    if (!fullName || !url) return []
    return [{ rank: typeof repo.rank === 'number' ? repo.rank : 0, fullName, description: typeof repo.description === 'string' ? repo.description.trim() : '', language: typeof repo.language === 'string' && repo.language ? repo.language : 'Unknown', languageColor: typeof repo.languageColor === 'string' ? repo.languageColor : '#8B949E', starsToday: typeof repo.starsToday === 'number' ? Math.max(0, repo.starsToday) : 0, totalStars: typeof repo.totalStars === 'number' ? Math.max(0, repo.totalStars) : 0, forks: typeof repo.forks === 'number' ? Math.max(0, repo.forks) : 0, url }]
  })
  return { updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : '', date: typeof record.date === 'string' ? record.date : '', source: safeUrl(record.source), repositories, languages: Array.isArray(record.languages) ? record.languages.filter((item): item is Language => Boolean(item && typeof item === 'object' && typeof (item as Language).name === 'string')) : [], themes: Array.isArray(record.themes) ? record.themes.filter((item): item is Theme => Boolean(item && typeof item === 'object' && typeof (item as Theme).name === 'string')) : [] }
}

const loadRadar = async () => {
  status.value = 'loading'
  try { const response = await fetch('/tech-news/github-trending.json', { cache: 'no-store' }); if (!response.ok) throw new Error(`HTTP ${response.status}`); payload.value = normalize(await response.json()); status.value = payload.value.repositories.length ? 'ready' : 'empty' } catch { status.value = 'error' }
}
onMounted(loadRadar)

const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
const isFresh = computed(() => payload.value.date === today())
const filteredRepos = computed(() => language.value === 'all' ? payload.value.repositories : payload.value.repositories.filter((repo) => repo.language === language.value))
const activeRepository = computed(() => filteredRepos.value[activeRepo.value])
watch(language, () => { activeRepo.value = 0 })
const languageName = (name: string) => name === 'Unknown' ? copy.value.unknown : name
const maxStars = computed(() => Math.max(...payload.value.repositories.map((repo) => repo.starsToday), 1))
const totalStarsToday = computed(() => payload.value.repositories.reduce((sum, repo) => sum + repo.starsToday, 0))
const orbitHeight = (stars: number) => `${(stars / maxStars.value) * 100}%`
const formatNumber = (value: number) => new Intl.NumberFormat(currentLanguage.value === 'zh' ? 'zh-CN' : 'en-US', { notation: value >= 10_000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(value)
const displayDate = (value: string, time = false) => { if (!value) return '—'; const parsed = new Date(time ? value : `${value.slice(0, 10)}T00:00:00+08:00`); if (Number.isNaN(parsed.getTime())) return value; return new Intl.DateTimeFormat(currentLanguage.value === 'zh' ? 'zh-CN' : 'en-US', { timeZone: 'Asia/Shanghai', month: 'short', day: '2-digit', ...(time ? { hour: '2-digit', minute: '2-digit', hour12: false } : {}) }).format(parsed) }
const themeName = (name: string) => currentLanguage.value === 'zh' ? ({ 'Agent systems': 'Agent 系统', 'Developer tools': '开发者工具', 'AI infrastructure': 'AI 基础设施', 'Data & systems': '数据与系统', Security: '安全' }[name] ?? name) : name
</script>

<template>
  <main class="radar-page">
    <SignalDesk
      radar :intro="copy.intro" :date="payload.date" :date-label="displayDate(payload.date)"
      :ready="status === 'ready'" :fresh="isFresh"
      :facts="[
        { label: copy.repos, value: payload.repositories.length },
        { label: copy.stars, value: '+' + formatNumber(totalStarsToday) },
        { label: copy.languages, value: payload.languages.length },
      ]"
      :chart="copy.orbit" :scale="copy.orbitHint"
    >
      <div class="orbit">
        <button v-for="(repo, index) in filteredRepos" :key="repo.fullName"
          type="button" :aria-pressed="activeRepo === index"
          :aria-label="`${repo.rank}. ${repo.fullName}, ${copy.stars}: ${repo.starsToday}`"
          @mouseenter="activeRepo = index" @focus="activeRepo = index" @click="activeRepo = index">
          <i :style="{ height: orbitHeight(repo.starsToday), animationDelay: index * 35 + 'ms' }"></i>
          <span>{{ String(repo.rank).padStart(2, '0') }}</span>
        </button>
      </div>
      <footer v-if="activeRepository">
        <span>
          {{ languageName(activeRepository.language) }} · +{{ formatNumber(activeRepository.starsToday) }} {{ copy.stars.toLowerCase() }}
        </span>
        <a :href="activeRepository.url" target="_blank" rel="noopener noreferrer">{{ activeRepository.fullName }} ↗</a>
      </footer>
    </SignalDesk>

    <section class="radar-board" aria-labelledby="ranking-title">
      <div class="shell radar-board__grid">
        <aside class="spectrum">
          <div class="spectrum__sticky">
            <p class="mono-label">{{ copy.filter }}</p>
            <nav :aria-label="copy.filter">
              <button type="button" :aria-pressed="language === 'all'" @click="language = 'all'">
                <span>{{ copy.all }}</span><b>{{ payload.repositories.length }}</b>
              </button>
              <button v-for="item in payload.languages" :key="item.name" type="button"
                :aria-pressed="language === item.name" @click="language = item.name">
                <span><i :style="{ backgroundColor: item.color }"></i>{{ languageName(item.name) }}</span>
                <b>{{ item.share }}%</b>
              </button>
            </nav>
            <div class="spectrum__note">
              <span>{{ copy.updated }}</span>
              <time :datetime="payload.updatedAt">{{ displayDate(payload.updatedAt, true) }}</time>
            </div>
          </div>
        </aside>
        <div class="repo-river">
          <h2 id="ranking-title" aria-live="polite">
            {{ language === 'all' ? copy.ranking : languageName(language) }}
          </h2>
          <div v-if="status === 'loading'" class="radar-state" role="status">{{ copy.loading }}</div>
          <div v-else-if="status === 'empty'" class="radar-state">{{ copy.empty }}</div>
          <div v-else-if="status === 'error'" class="radar-state" role="alert">
            <p>{{ copy.error }}</p><button type="button" @click="loadRadar">{{ copy.retry }}</button>
          </div>
          <ol v-else class="repo-list">
            <li v-for="repo in filteredRepos" :key="repo.fullName">
              <article class="repo-card">
                <strong class="repo-rank">{{ String(repo.rank).padStart(2, '0') }}</strong>
                <div class="repo-copy">
                  <p class="repo-language"><i :style="{ backgroundColor: repo.languageColor }"></i>{{ languageName(repo.language) }}</p>
                  <h3><a :href="repo.url" target="_blank" rel="noopener noreferrer">{{ repo.fullName }}</a></h3>
                  <p class="repo-description">{{ repo.description || '—' }}</p>
                  <a class="repo-open" :href="repo.url" target="_blank" rel="noopener noreferrer">{{ copy.open }} ↗</a>
                </div>
                <dl class="repo-metrics">
                  <div class="repo-metrics__today">
                    <dt>{{ copy.today }}</dt><dd>+{{ formatNumber(repo.starsToday) }}</dd>
                  </div>
                  <div><dt>{{ copy.total }}</dt><dd>{{ formatNumber(repo.totalStars) }}</dd></div>
                  <div><dt>{{ copy.forks }}</dt><dd>{{ formatNumber(repo.forks) }}</dd></div>
                </dl>
              </article>
            </li>
          </ol>
        </div>
      </div>
    </section>

    <section v-if="payload.themes.length" class="attention" aria-labelledby="attention-title">
      <div class="shell attention__grid">
        <div>
          <p class="mono-label">{{ copy.themes }}</p>
          <h2 id="attention-title">{{ copy.themesTitle }}</h2>
        </div>
        <ol>
          <li v-for="(theme, index) in payload.themes" :key="theme.name">
            <span>{{ String(index + 1).padStart(2, '0') }}</span>
            <div><h3>{{ themeName(theme.name) }}</h3><p>{{ theme.repositories.join(' · ') }}</p></div>
            <strong>{{ theme.count }}/{{ payload.repositories.length }}</strong>
          </li>
        </ol>
        <a v-if="payload.source" :href="payload.source" target="_blank" rel="noopener noreferrer">{{ copy.source }} ↗</a>
      </div>
    </section>
  </main>
</template>

<style scoped>
.radar-page { overflow-wrap: anywhere; }
.orbit {
  display: flex;
  height: 114px;
  margin-bottom: 32px;
  background: linear-gradient(#ffffff19 1px, transparent 1px) 0 0 / 100% 25%;
}
.orbit button {
  display: flex;
  align-items: end;
  justify-content: center;
  flex: 1;
}
.orbit button i {
  display: block;
  width: 62%;
  max-width: 46px;
  background: linear-gradient(180deg, #649dff 0%, #3364d6 100%);
  mask-image: repeating-linear-gradient(to bottom, black 0 5px, transparent 5px 6px);
  opacity: .8;
  transform-origin: bottom;
  animation: acquire 650ms cubic-bezier(.2,.75,.27,1) backwards;
  transition: opacity .18s ease;
}
.orbit button[aria-pressed="true"] i {
  background: linear-gradient(180deg, #dcfaff 0%, #76c6ff 45%, #3d76fa 100%);
  opacity: 1;
}
.orbit button span {
  position: absolute;
  top: calc(100% + 6px);
}
@keyframes acquire { from { transform: scaleY(0); } }
.radar-board {
  border-top: 1px solid var(--line);
  background: var(--surface);
}
.radar-board__grid {
  display: grid;
  grid-template-columns: minmax(205px, .42fr) minmax(0, 1.58fr);
  gap: clamp(36px, 5vw, 76px);
}
.spectrum {
  border-right: 1px solid var(--line);
}
.spectrum__sticky {
  position: sticky;
  top: 96px;
  padding: 42px 26px 42px 0;
}
.spectrum .mono-label { margin-bottom: 25px; }
.spectrum nav { border-top: 1px solid var(--line-strong); }
.spectrum button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  min-height: 46px;
  padding: 10px 0;
  border: 0;
  border-bottom: 1px solid var(--line);
  color: var(--muted);
  background: transparent;
  font: 0.78rem var(--mono);
  cursor: pointer;
}
.spectrum button span, .repo-language {
  display: flex;
  align-items: center;
  gap: 8px;
}
.spectrum i, .repo-language i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px #80808055;
}
.spectrum button b { font-weight: 500; }
.spectrum button:hover, .spectrum button[aria-pressed="true"] {
  color: var(--blue);
  border-color: currentColor;
}
.spectrum__note {
  display: grid;
  gap: 5px;
  margin-top: 36px;
  color: var(--muted);
  font: 0.74rem var(--mono);
}
.spectrum__note time { color: var(--ink); }
.repo-river { padding: 42px 0 82px; }
.repo-river h2 {
  margin: 0 0 22px;
  font-size: clamp(2rem, 3vw, 2.5rem);
  line-height: 1;
}
.repo-list {
  padding: 0;
  margin: 0;
  border-top: 2px solid var(--blue);
  list-style: none;
}
.repo-card {
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr) 202px;
  gap: 22px;
  padding: 28px 0;
  border-bottom: 1px solid var(--line);
  transition: border-color .2s ease;
}
.repo-card:is(:hover, :focus-within) { border-color: var(--blue); }
.repo-rank {
  color: var(--blue);
  font: 500 1.7rem/1 var(--mono);
}
.repo-language {
  margin: 0 0 10px;
  color: var(--muted);
  font: 0.78rem var(--mono);
}
.repo-copy h3 {
  margin: 0;
  font-size: clamp(1.25rem, 2.1vw, 2rem);
  line-height: 1.2;
}
.repo-copy h3 a { text-decoration: none; }
.repo-copy h3 a:hover { color: var(--blue); }
.repo-description {
  margin: 12px 0 4px;
  color: var(--muted);
}
.repo-open, .attention__grid > a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: var(--blue);
  font: 500 0.8rem var(--mono);
  text-underline-offset: 4px;
}
.repo-metrics {
  display: grid;
  grid-template-columns: 1.12fr 1fr;
  margin: 0;
  align-content: start;
}
.repo-metrics div {
  padding: 10px 0 10px 12px;
  border-left: 1px solid var(--line);
}
.repo-metrics__today { grid-column: 1 / -1; }
.repo-metrics dt { color: var(--muted); font: 0.74rem var(--mono); }
.repo-metrics dd {
  margin: 4px 0 0;
  font: 600 1rem var(--mono);
}
.repo-metrics__today dd { color: var(--blue); font-size: 1.35rem; }
.radar-state {
  padding: 40px 0;
  border-block: 1px solid var(--line);
  color: var(--muted);
}
.radar-state button {
  min-height: 44px;
  padding: 9px 13px;
  border: 1px solid var(--blue);
  color: var(--blue);
  background: transparent;
  cursor: pointer;
}
.attention {
  padding: 82px 0;
  border-top: 1px solid var(--line);
  background: var(--paper-deep);
}
.attention__grid {
  display: grid;
  grid-template-columns: .8fr 1.2fr;
  gap: 20px clamp(40px, 6vw, 110px);
}
.attention h2 {
  margin: 16px 0 0;
  font-size: clamp(2rem, 4vw, 3.8rem);
  line-height: 1.08;
}
.attention ol {
  padding: 0;
  margin: 0;
  border-top: 1px solid var(--line-strong);
  list-style: none;
}
.attention li {
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
  padding: 22px 0;
  border-bottom: 1px solid var(--line);
}
.attention li > span { color: var(--blue); font: 0.75rem var(--mono); }
.attention h3 { margin: 0 0 6px; font-size: 1.25rem; }
.attention li p { margin: 0; color: var(--muted); font: 0.8rem/1.6 var(--mono); }
.attention li > strong { color: var(--blue); font: 500 1rem var(--mono); }
.attention__grid > a { grid-column: 2; justify-self: start; }
@media (max-width: 960px) {
  .radar-board__grid, .attention__grid { grid-template-columns: minmax(0, 1fr); }
  .radar-board__grid { gap: 0; }
  .spectrum { border-right: 0; }
  .spectrum__sticky { position: static; padding: 0; }
  .spectrum .mono-label, .spectrum__note { display: none; }
  .spectrum nav {
    display: flex;
    overflow-x: auto;
    gap: 14px;
    border: none;
    scrollbar-width: thin;
  }
  .spectrum button {
    flex: none;
    width: max-content;
    min-height: 52px;
    padding: 12px 4px;
    font: 500 0.82rem var(--body);
    border-width: 2px;
    outline-offset: -3px;
  }
  .repo-river { padding: 24px 0 52px; }
  .repo-river h2 { margin-bottom: 16px; font-size: 1.75rem; }
  .attention { padding: 48px 0; }
  .attention__grid > a { grid-column: 1; }
}
@media (max-width: 720px) {
  .repo-card { grid-template-columns: 36px minmax(0, 1fr); gap: 14px; padding-block: 22px; }
  .repo-rank { font-size: 1.45rem; }
  .repo-description { font-size: 0.94rem; }
  .repo-metrics { grid-column: 1 / -1; grid-template-columns: 1fr 1fr 1fr; }
  .repo-metrics div { padding: 0 0 0 8px; }
  .repo-metrics__today { grid-column: auto; }
  .repo-metrics__today dd { font-size: 1rem; }
}
</style>
