<script setup lang="ts">
import { computed, ref } from 'vue'
import OpticalLoop from './OpticalLoop.vue'
import ProjectReel from './ProjectReel.vue'
import { RouterLink } from 'vue-router'
import { useLanguage } from '../composables/useLanguage'
import PrismSignature from './PrismSignature.vue'

const { currentLanguage } = useLanguage()
const activeStep = ref(3)
const view = ref(0)
const zh = computed(() => currentLanguage.value === 'zh')
const reel = ref<InstanceType<typeof ProjectReel>>()

const content = computed(() => currentLanguage.value === 'zh'
  ? {
      kicker: 'AI Agent 工程师',
      intro: '我在北京的 VisionFlow AI 做桌面 Agent、实时语音与评测系统，让每一次错误都能被发现、回放和修复。',
      primary: '播放作品短片',
      secondary: '查看案例',
      techNews: '科技情报',
      traceTitle: 'Agent Trace Inspector',
      traceCase: 'sanitized · routing shadow',
      traceId: 'trace / vf-shadow-029',
      verdict: '判定：进入人工审核',
      stepLabel: '选择轨迹节点查看判定依据',
      detailLabels: ['输入', '结果', '门禁'],
    }
  : {
      kicker: 'AI Agent Engineer',
      intro: 'I build desktop agents and real-time voice tools at VisionFlow AI in Beijing. I also build the tests that catch their mistakes.',
      primary: 'Play reel',
      secondary: 'View work',
      techNews: 'Tech Signal',
      traceTitle: 'Agent Trace Inspector',
      traceCase: 'sanitized · routing shadow',
      traceId: 'trace / vf-shadow-029',
      verdict: 'decision: held for review',
      stepLabel: 'Select a trace node to inspect its decision evidence',
      detailLabels: ['input', 'result', 'gate'],
    })

const traceSteps = computed(() => currentLanguage.value === 'zh'
  ? [
      { key: '01', name: '捕获运行', meta: 'tool + feedback', state: 'pass', detail: ['点踩 + 工具轨迹', '保存最小上下文', '隐私最小化'] },
      { key: '02', name: '标准化信号', meta: 'stable fields', state: 'pass', detail: ['route=calendar', '稳定字段已提取', '格式校验通过'] },
      { key: '03', name: '回放候选规则', meta: 'shadow mode', state: 'pass', detail: ['candidate=v17', '29 个套件中回放', '无线上流量影响'] },
      { key: '04', name: '比较语义', meta: 'latency + output', state: 'review', detail: ['基线 vs. 候选', '+184ms / 语义变化', '超出自动接受阈值'] },
      { key: '05', name: '发布决策', meta: 'atomic bundle', state: 'held', detail: ['原子审查包', '等待责任人确认', '未进入生产'] },
    ]
  : [
      { key: '01', name: 'Capture run', meta: 'tool + feedback', state: 'pass', detail: ['negative feedback + tool trace', 'minimal context retained', 'privacy minimization'] },
      { key: '02', name: 'Normalize signal', meta: 'stable fields', state: 'pass', detail: ['route=calendar', 'stable fields extracted', 'schema gate passed'] },
      { key: '03', name: 'Replay candidate rule', meta: 'shadow mode', state: 'pass', detail: ['candidate=v17', 'replayed across 29 suites', 'zero production traffic impact'] },
      { key: '04', name: 'Compare semantics', meta: 'latency + output', state: 'review', detail: ['baseline vs. candidate', '+184ms / semantic delta', 'outside auto-accept bound'] },
      { key: '05', name: 'Release decision', meta: 'atomic bundle', state: 'held', detail: ['atomic review bundle', 'owner confirmation required', 'not promoted to production'] },
    ])

const activeTrace = computed(() => traceSteps.value[activeStep.value] ?? traceSteps.value[0]!)
</script>

<template>
  <section id="home" class="hero" aria-labelledby="hero-title">
    <div class="hero-stage">
    <div class="shell hero-grid">
      <div :class="['hero-copy', { 'is-zh': currentLanguage === 'zh' }]">
        <p class="role"><svg viewBox="0 0 38 22" width="38" height="22" aria-hidden="true"><path d="M1 11h6l4-8 6 16 5-14 4 10 3-4h8" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="2.4"/></svg>{{ content.kicker }}</p>
        <h1 id="hero-title"><span>Nathan </span><span>Shan<i>.</i></span></h1>
        <p class="hero-intro">{{ content.intro }}</p>
        <div class="hero-actions">
          <button type="button" class="button play" @click="reel?.open()">
            <svg width="13" height="15" viewBox="0 0 13 15" fill="currentColor" aria-hidden="true"><path d="M1 1L12 7.5 1 14Z"/></svg>
            {{ content.primary }} <span>0:18</span>
          </button>
          <a class="button button--ghost" href="#work">{{ content.secondary }}</a>
        </div>
      </div>

      <div class="hero-window-bridge">
      <div v-if="view === 0" class="trace-window optical-window"><OpticalLoop /></div>
      <div v-else-if="view === 1" class="trace-window prism-window"><PrismSignature /></div>
      <article v-else class="trace-window" aria-labelledby="trace-title">
        <div class="trace-chrome">
          <div class="window-dots" aria-hidden="true"><span></span><span></span><span></span></div>
          <p id="trace-title">{{ content.traceTitle }}</p>
          <span>{{ zh ? '脱敏示例' : 'EXAMPLE' }}</span>
        </div>

        <div class="trace-meta">
          <div>
            <p>{{ content.traceId }}</p>
            <strong>{{ content.traceCase }}</strong>
          </div>
          <span class="trace-verdict">{{ content.verdict }}</span>
        </div>

        <p class="sr-only">{{ content.stepLabel }}</p>
        <ol class="trace-steps">
          <li v-for="(step, index) in traceSteps" :key="step.key">
            <button
              type="button"
              :class="['trace-step', `state-${step.state}`, { active: activeStep === index }]"
              :aria-pressed="activeStep === index"
              @click="activeStep = index"
            >
              <span class="trace-index">{{ step.key }}</span>
              <span class="trace-node" aria-hidden="true"></span>
              <span class="trace-name"><strong>{{ step.name }}</strong><small>{{ step.meta }}</small></span>
              <span class="trace-state">{{ step.state }}</span>
            </button>
          </li>
        </ol>

        <div class="trace-detail" aria-live="polite">
          <p class="mono-label">node / {{ activeTrace.key }}</p>
          <dl>
            <div v-for="(item, index) in activeTrace.detail" :key="item">
              <dt>{{ content.detailLabels[index] }}</dt>
              <dd>{{ item }}</dd>
            </div>
          </dl>
        </div>
      </article>
      <div class="hero-perspective-toggle" role="group" :aria-label="zh ? '选择互动场景' : 'Interactive scenes'">
        <button type="button" v-for="(label,i) in (zh ? ['光学回路','玻璃棱镜','Agent 轨迹'] : ['Optical loop','Prism','Agent trace'])" :key="i" :aria-pressed="view === i" @click="view = i">
          <svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" fill="none" stroke-width="1.5" aria-hidden="true">
            <path v-if="i === 0" d="M10 4C2-2-1 13 6 12S13-1 17 6 11 17 7 16 4 10 10 4Z"/>
            <path v-else-if="i === 1" d="M10 2 18 16H2Z M10 2 7 16"/>
            <path v-else d="M1 10H5L8 4 12 16 15 10H19"/>
          </svg>{{ label }}
        </button>
      </div>
      <div class="hero-product-bridge" aria-hidden="true">
        <div class="bridge-chrome"><span>● ● ●</span><span>HiPilot Desktop</span><span>↗</span></div>
        <img src="/demos/hipilot/preview-panel.webp" alt="" width="956" height="768" />
      </div>
      </div>
    </div>
    <p class="hero-handoff-title" aria-hidden="true">{{ currentLanguage === 'zh' ? '从思考，到行动。' : 'From thinking. To doing.' }}</p>
    <div class="shell hero-footnote">
      <a class="motion-invitation" href="#in-motion"><span aria-hidden="true"></span>{{ zh ? '滚动浏览作品' : 'Scroll to explore' }}</a>
      <div class="foot-links"><RouterLink to="/tech-news">{{ content.techNews }}</RouterLink><a href="#contact">{{ zh ? '联系我' : 'Get in touch' }}</a></div>
    </div>
    </div>
  </section>
  <ProjectReel ref="reel" />
</template>

<style scoped>
.hero-stage { display: contents; }
.hero-window-bridge { position: relative; min-width: 0; }
.prism-window { border-color: #343944; box-shadow: var(--shadow) !important; }
.hero-perspective-toggle { display:flex; align-items:center;justify-content:center; gap:clamp(8px,2.1vw,34px); position:relative; margin-top:1.1rem; }
.hero-perspective-toggle button { display:flex; align-items:center; gap:7px; min-height:44px; border:0; border-bottom:2px solid transparent; padding:0 3px; cursor:pointer; background:none; color:var(--muted); font:500 .9rem var(--body); }
.hero-perspective-toggle button:is(:hover,[aria-pressed="true"]) { color:var(--blue); border-color:currentColor; }
.hero-product-bridge, .hero-handoff-title { display: none; }
.hero-product-bridge { position: absolute; inset: 0; border: 1px solid #788baa; border-radius: 7px; background: #101725; overflow: hidden; pointer-events: none; }
.bridge-chrome { display: flex; justify-content: space-between; padding: 10px 14px; color: #9eadc4; font: 9px var(--mono); border-bottom: 1px solid #344258; }
.hero-product-bridge img { height: calc(100% - 34px); width: 100%; object-fit: contain; }
.hero { position:relative; display:grid; min-height:100svh; align-items:center; padding:112px 0 28px; overflow:clip; background:var(--paper); }
.hero-stage { display:grid; align-items:center; gap:28px; }
.hero-grid { display:grid; grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr); gap:3vw; align-items:center; }
.role { display:flex; align-items:center; gap:13px; color:var(--blue); font:500 .94rem var(--mono); text-transform:uppercase; letter-spacing:.08em; margin:0; }
.hero-copy h1 { margin:.22em 0 .21em -.05em; font: 600 clamp(5rem,min(10vw,16svh),10rem)/.84 var(--display); letter-spacing:-.073em; }
.hero-copy h1 span { display:block; }
.hero-copy h1 i { font-style:normal; color:var(--blue); }
.hero-intro { max-width:26em; color:var(--muted); font:400 clamp(1.06rem,1.42vw,1.27rem)/1.55 var(--body); letter-spacing:-.017em; margin:0 0 1.65em; text-wrap:pretty; }
.hero-actions { display:flex; align-items:center; gap:14px; }
.hero-actions .button { font:600 1rem var(--body); border-radius:100px; padding:0 24px; height:54px; cursor:pointer; background:transparent; border:1px solid var(--line-strong); color:var(--ink); letter-spacing:-.01em; }
.hero-actions .play { color:white; background:#174bfa; border-color:transparent; gap:12px; }
.play span { color:#e3eaff; font: .8125rem var(--mono); }
.hero-actions .button:hover { background:var(--solid-bg); color:var(--solid-text); box-shadow:0 8px 25px #0f36aa24; }
.hero-actions .button:hover span { color:inherit; }
.hero-window-bridge .optical-window { position:relative; height:clamp(365px,min(43vw,61svh),680px); overflow:visible; box-shadow:none; border:0; background:transparent; }
.trace-window {
  border: 1px solid #252b36;
  border-radius: 18px;
  color: #e7ebf1;
  background: #0d1118;
  box-shadow: var(--shadow);
  overflow: hidden;
}

.trace-chrome {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  min-height: 45px;
  padding: 0 15px;
  border-bottom: 1px solid #252b36;
  color: #9ba5b4;
  font-family: var(--mono);
  font-size: 0.75rem;
  letter-spacing: 0.04em;
}

.trace-chrome p {
  margin: 0;
  color: #dce3ed;
}

.trace-chrome > span {
  justify-self: end;
  color: #6bd2c6;
}

.window-dots {
  display: flex;
  gap: 5px;
}

.window-dots span {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #3a4350;
}

.trace-meta {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  padding: 20px 22px;
  border-bottom: 1px solid #252b36;
}

.trace-meta p,
.trace-meta strong {
  display: block;
  margin: 0;
  font-family: var(--mono);
}

.trace-meta p {
  margin-bottom: 3px;
  color: #778293;
  font-size: 0.75rem;
}

.trace-meta strong {
  color: #e7ebf1;
  font-size: 0.76rem;
}

.trace-verdict {
  padding: 5px 8px;
  border: 1px solid #765421;
  border-radius: 3px;
  color: #f0bd68;
  background: rgba(183, 121, 31, 0.11);
  font-family: var(--mono);
  font-size: 0.75rem;
  white-space: nowrap;
}

.trace-steps {
  padding: 10px 0;
  margin: 0;
  list-style: none;
}

.trace-step {
  display: grid;
  grid-template-columns: 30px 18px 1fr auto;
  gap: 10px;
  align-items: center;
  width: 100%;
  padding: 10px 22px;
  border: 0;
  color: #9ba5b4;
  background: transparent;
  cursor: pointer;
  text-align: left;
}

.trace-step:hover,
.trace-step.active {
  color: #f4f6f9;
  background: #151b24;
}

.trace-step.active {
  box-shadow: inset 2px 0 0 var(--blue);
}

.trace-index,
.trace-state,
.trace-name small {
  font-family: var(--mono);
  font-size: 0.75rem;
}

.trace-index {
  color: #96a8c6;
}

.trace-node {
  position: relative;
  width: 9px;
  height: 9px;
  border: 2px solid #0d1118;
  border-radius: 50%;
  background: #5ec5b8;
  box-shadow: 0 0 0 1px #5ec5b8;
}

.trace-node::after {
  position: absolute;
  top: 10px;
  left: 2px;
  width: 1px;
  height: 31px;
  background: #323b48;
  content: '';
}

.trace-steps li:last-child .trace-node::after {
  display: none;
}

.state-review .trace-node,
.state-held .trace-node {
  background: #e2a849;
  box-shadow: 0 0 0 1px #e2a849;
}

.trace-name strong,
.trace-name small {
  display: block;
}

.trace-name strong {
  color: inherit;
  font-size: 0.75rem;
  font-weight: 500;
}

.trace-name small {
  margin-top: 2px;
  color: #a2adc2;
}

.trace-state {
  text-transform: uppercase;
}

.state-pass .trace-state {
  color: #5ec5b8;
}

.state-review .trace-state,
.state-held .trace-state {
  color: #e2a849;
}

.trace-detail {
  padding: 17px 22px 19px;
  border-top: 1px solid #252b36;
  background: #10151d;
}

.trace-detail .mono-label {
  margin-bottom: 12px;
  color: #a6b2c6;
}

.trace-detail dl {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin: 0;
}

.trace-detail dl div {
  min-width: 0;
  padding: 8px;
  border: 1px solid #252b36;
  border-radius: 3px;
}

.trace-detail dt {
  color: #a2adc2;
  font-family: var(--mono);
  font-size: 0.75rem;
  text-transform: uppercase;
}

.trace-detail dd {
  margin: 4px 0 0;
  color: #d3d9e2;
  font-family: var(--mono);
  font-size: 0.75rem;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.hero-footnote { display:flex; align-items:center; justify-content:space-between; border-top:1px solid var(--line); padding-top:14px; font:500 .875rem var(--body); color:var(--muted); }
.hero-footnote a { text-decoration:none; display:inline-flex; align-items:center; min-height:44px; }
.hero-footnote a:hover { color:var(--blue); }
.foot-links { display:flex; gap:32px; }
.motion-invitation { gap:12px; }
.motion-invitation span { border:1.5px solid currentColor; height:22px; width:14px; border-radius:10px; }
.motion-invitation span::before { display:block; content:''; margin:4px auto; background:currentColor; width:2px;height:5px; animation:scroll 2s ease-in-out infinite; }
@keyframes scroll { 50% { transform:translateY(6px); } }
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media(max-width:900px) {
  .hero-copy h1 { font-size:10.4vw; }
  .hero-actions .button { padding:0 16px; font-size:.91rem; }
  .hero-perspective-toggle button {font-size:.84rem;}
}
@media(max-width:760px) {
  .hero { padding:100px 0 24px; }
  .hero-grid { grid-template-columns:1fr;gap:30px; }
  .hero-copy h1 { font-size:clamp(3.1rem,14.3vw,6rem); margin:.36em 0 .34em -.04em; letter-spacing:-.069em; }
  .hero-copy h1 span { display:inline-block; }
  .hero-copy h1 span + span { margin-left:.22em; }
  .hero-intro { font-size:1.04rem; line-height:1.5; margin-bottom:20px; }
  .hero-actions { gap:10px; }
  .hero-actions .button { height:48px; padding:0 18px; }
  .hero-actions .play { gap:9px; }
  .hero-window-bridge .optical-window { height:min(80vw,420px); }
  .hero-perspective-toggle { margin-top:14px;gap:5vw; }
  .hero-perspective-toggle button { font-size:.86rem;gap:5px;padding:0; }
  .hero-stage { gap:24px; }
  .role {font-size:.8125rem;gap:9px}
  .hero-footnote { font-size:.8rem;gap:8px; }
  .foot-links { gap:14px; }
  .trace-window:not(.optical-window) { margin:0; width:100%; }
  .trace-chrome {
    grid-template-columns: 1fr auto;
  }

  .window-dots {
    display: none;
  }

  .trace-meta {
    align-items: flex-start;
    flex-direction: column;
  }

  .trace-step {
    grid-template-columns: 24px 14px 1fr;
    padding-inline: 15px;
  }

  .trace-state {
    display: none;
  }

  .trace-detail {
    padding-inline: 15px;
  }

  .trace-detail dl div {display:flex;align-items:center;gap:12px;}
  .trace-detail dd {margin:0;}
  .trace-name small { display:none; }
  .trace-detail dl {
    grid-template-columns: 1fr;
  }

}
@media(max-width:365px){.hero-perspective-toggle svg,.play span{display:none}.hero-footnote .motion-invitation span{display:none}}
</style>
