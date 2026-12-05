<template>
  <div class="home">
    <!-- Hero：WebGL 星球 + 场景切换 + 仪表盘，原单页的视觉保留在这里 -->
    <section class="hero">
      <div class="hero-fallback"></div>
      <PlanetCanvas :scene="scene" :paused="paused" />
      <div class="panels"><div class="panel"></div><div class="panel"></div><div class="panel"></div></div>

      <div class="hero-status"><i class="dot"></i> LIVE / ENERGY SYSTEM</div>
      <button class="pill menu-btn" @click="menuOpen = true">☰ &nbsp; MENU</button>
      <button class="pill pause-btn" :aria-pressed="paused" @click="paused = !paused">
        {{ paused ? '▶  PLAY' : 'Ⅱ  PAUSE' }}
      </button>
      <div class="scene-title">0{{ scene + 1 }} / {{ sceneNames[scene] }}</div>

      <div class="left-copy">
        <p class="eyebrow">PIONEERING / 001</p>
        <h1>NEXT-GEN FUEL<br />FOR A SUSTAINABLE<br />FUTURE.</h1>
        <div class="sub-row">
          <router-link class="pill" to="/sustainability">Pioneering Sustainable Solutions ↗</router-link>
          <small>EST. / 01</small>
        </div>
      </div>

      <!-- 场景 tab：v-model 双向绑定场景编号 -->
      <div class="hero-controls">
        <SceneTabs v-model="scene" />
      </div>

      <div class="right-copy">
        <p>We are redefining the future of energy through intelligent innovation, sustainable technology and next-generation performance.</p>
        <div class="gauge-box">
          <h2>EFFICIENCY<br />POWER</h2>
          <div class="gauge-wrap">
            <button class="circle-btn" aria-label="上一场景" @click="prevScene">‹</button>
            <EnergyGauge :value="gaugeValue" />
            <button class="circle-btn light" aria-label="下一场景" @click="nextScene">›</button>
          </div>
        </div>
      </div>

      <div class="coords">CORE / 001 &nbsp; — &nbsp; FUTURE ENERGY SYSTEM</div>
      <button class="preview" aria-label="查看未来交通案例" @click="caseOpen = true">
        <svg viewBox="0 0 180 160" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#82a1b1" /><stop offset="1" stop-color="#d4dfcd" /></linearGradient>
            <linearGradient id="land" x2="0" y2="1"><stop stop-color="#536b53" /><stop offset="1" stop-color="#10291e" /></linearGradient>
          </defs>
          <rect width="180" height="160" fill="url(#sky)" />
          <path d="M0 80 38 13 69 55 103 22 135 56 180 4V160H0Z" fill="#3e5555" />
          <path d="m0 54 35 30 39-11 27 21 30-40 49 24v82H0Z" fill="url(#land)" />
          <path d="M0 160 79 99 106 98 180 160Z" fill="#4f5658" />
          <path d="m47 160 45-60" stroke="#dce4d5" stroke-width="1.5" />
          <path d="M63 125 70 115 91 110 113 112 126 124 132 128 130 138 61 138Z" fill="#dce8ec" />
          <path d="m77 116 17-4 18 3 9 10H73Z" fill="#263d4d" />
          <circle cx="76" cy="137" r="8" fill="#11191c" />
          <circle cx="117" cy="137" r="8" fill="#11191c" />
        </svg>
        <span class="circle-btn light preview-btn">↗</span>
      </button>
    </section>

    <!-- 统计卡片：数据来自 Pinia store 的 stats（computed） -->
    <section class="stats-section">
      <div class="stats-grid">
        <StatCard>
          <template #title>设备总数</template>
          <template #value>{{ stats.total }} 台</template>
          覆盖光伏 / 风电 / 储能 / 氢能
        </StatCard>
        <StatCard>
          <template #title>运行中</template>
          <template #value>{{ stats.running }} 台</template>
          其余设备维护中或已停用
        </StatCard>
        <StatCard>
          <template #title>总功率</template>
          <template #value>{{ (stats.totalPower / 1000).toFixed(1) }} MW</template>
          四类能源装机合计
        </StatCard>
        <StatCard>
          <template #title>平均效率</template>
          <template #value>{{ stats.avgEfficiency }}%</template>
          全部设备效率的平均值
        </StatCard>
      </div>
      <router-link class="pill primary-link" to="/devices">进入设备管理 →</router-link>
    </section>

    <!-- 创新 / 可持续卡片区 -->
    <section class="section" id="innovation">
      <span class="eyebrow">01 / INNOVATION</span>
      <h2>REDEFINING THE<br />FUTURE OF ENERGY.</h2>
      <p>以智能技术探索更高效的能源系统，让先进材料、清洁动力与未来交通连接起来。以下内容为创意展示，不代表任何真实企业的技术性能。</p>
      <div class="cards">
        <article class="card"><small>01 / INTELLIGENT</small><h3>Intelligent Energy</h3><p>智能能源分配、动态监测与高效能源管理。</p></article>
        <article class="card"><small>02 / SUSTAINABLE</small><h3>Sustainable Fuel</h3><p>探索清洁燃料与可持续能源的未来应用。</p></article>
        <article class="card"><small>03 / PERFORMANCE</small><h3>Advanced Power</h3><p>以先进动力系统连接未来工业和交通。</p></article>
      </div>
    </section>

    <section class="section" id="sustainability">
      <span class="eyebrow">02 / SUSTAINABILITY</span>
      <h2>POWERING A<br />BETTER TOMORROW.</h2>
      <p>从未来新能源汽车到智慧城市，探索科技与自然环境共同发展的可能性。</p>
      <router-link class="pill" to="/sustainability">查看可持续数据 ↑</router-link>
    </section>

    <!-- 菜单弹窗：用 ConfirmDialog 的思路自己写遮罩，这里是导航菜单 -->
    <div v-if="menuOpen" class="modal" @click.self="menuOpen = false">
      <div class="modal-body">
        <div class="modal-head">
          <span class="eyebrow">ENERGY / NAVIGATION</span>
          <button class="circle-btn" aria-label="关闭" @click="menuOpen = false">×</button>
        </div>
        <div class="menu-links">
          <router-link to="/" @click="menuOpen = false">01 / Overview</router-link>
          <router-link to="/devices" @click="menuOpen = false">02 / 设备管理</router-link>
          <router-link to="/cases" @click="menuOpen = false">03 / 应用案例</router-link>
          <router-link to="/sustainability" @click="menuOpen = false">04 / 可持续未来</router-link>
        </div>
      </div>
    </div>

    <!-- 案例弹窗 -->
    <div v-if="caseOpen" class="modal" @click.self="caseOpen = false">
      <div class="modal-body">
        <div class="modal-head">
          <span class="eyebrow">CASE / 001</span>
          <button class="circle-btn" aria-label="关闭" @click="caseOpen = false">×</button>
        </div>
        <h2 class="modal-title">Future Mobility</h2>
        <p class="modal-text">未来交通概念：以清洁能源为动力，结合先进材料与智能能源管理，让出行与自然环境和谐共存。本页面为设计概念演示。</p>
        <router-link class="pill" to="/cases" @click="caseOpen = false">查看全部案例 ↗</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useDeviceStore } from '../stores/deviceStore'
import PlanetCanvas from '../components/PlanetCanvas.vue'
import SceneTabs from '../components/SceneTabs.vue'
import EnergyGauge from '../components/EnergyGauge.vue'
import StatCard from '../components/StatCard.vue'

const store = useDeviceStore()
// computed 包一层：store 的 stats 是 getter，数据变了页面跟着变
const stats = computed(() => store.stats)

// 四个场景的名字和对应的仪表盘目标值
const sceneNames = ['ENERGY CORE', 'MOLECULAR NETWORK', 'ENERGY FLOW', 'SUSTAINABLE FUTURE']
const sceneValues = [80, 92, 86, 95]

const scene = ref(0) // 当前场景编号
const paused = ref(false) // 星球动画是否暂停
const gaugeValue = ref(80) // 仪表盘显示的效率值
const menuOpen = ref(false)
const caseOpen = ref(false)

// watch：场景一切换，仪表盘目标值跟着换
watch(scene, (val) => {
  gaugeValue.value = sceneValues[val]
})

const prevScene = () => { scene.value = (scene.value + 3) % 4 }
const nextScene = () => { scene.value = (scene.value + 1) % 4 }

onMounted(() => {
  // 首页也要有统计数据，store 空着就先拉一次
  if (store.devices.length === 0) store.fetchDevices()
})
</script>

<style scoped>
.hero {
  position: relative;
  min-height: 680px;
  height: 100svh;
  overflow: hidden;
  background: #04091e;
  padding: 20px;
}
.hero-fallback {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 59% 37%, #e0f5ff 0%, #467bda 3%, #1a3683 12%, #07102e 32%, #02040d 55%);
}
.panels {
  position: absolute;
  inset: 10px;
  display: grid;
  grid-template-columns: 41fr 18fr 41fr;
  gap: 7px;
  pointer-events: none;
}
.panel {
  border: 1px solid rgba(119, 157, 245, 0.11);
  border-radius: 20px;
  background: linear-gradient(145deg, #06112b11, #05102a05 50%, #07133344);
}
.menu-btn {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 3;
}
.hero-status {
  position: absolute;
  top: 92px;
  left: 36px;
  font-size: 9px;
  letter-spacing: 0.24em;
  color: #9eb7e2;
  display: flex;
  align-items: center;
  gap: 8px;
  z-index: 2;
}
.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #8bbaff;
  box-shadow: 0 0 13px #75acff;
  animation: pulse 2.2s infinite;
}
@keyframes pulse { 50% { opacity: 0.35; } }
.pause-btn {
  position: absolute;
  right: 3%;
  top: 90px;
  z-index: 2;
}
.scene-title {
  position: absolute;
  top: 17%;
  left: 50%;
  transform: translateX(-50%);
  font-size: 9px;
  letter-spacing: 0.28em;
  color: #adbee4;
  white-space: nowrap;
  z-index: 2;
}
.left-copy {
  position: absolute;
  bottom: 6.5%;
  left: 4%;
  width: 36%;
  z-index: 2;
}
.left-copy h1 {
  font-size: clamp(30px, 3.4vw, 66px);
  line-height: 1;
  letter-spacing: -0.065em;
  font-weight: 300;
  margin: 0 0 20px;
}
.sub-row {
  display: flex;
  gap: 9px;
  align-items: center;
  flex-wrap: wrap;
}
.sub-row small {
  color: #b1bdd3;
  letter-spacing: 0.14em;
  font-size: 9px;
}
.hero-controls {
  position: absolute;
  bottom: 6.5%;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2;
}
.right-copy {
  position: absolute;
  bottom: 7%;
  right: 4%;
  width: 34%;
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 20px;
  z-index: 2;
}
.right-copy p {
  font-size: 11px;
  line-height: 1.7;
  color: #b2bfd6;
  max-width: 175px;
  margin: 0 0 8px;
}
.gauge-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 175px;
  max-width: 230px;
}
.gauge-box h2 {
  font-size: 13px;
  font-weight: 400;
  line-height: 1.15;
  letter-spacing: 0.13em;
  text-align: center;
  margin: 0 0 9px;
}
.gauge-wrap {
  display: flex;
  align-items: center;
  gap: 9px;
}
.coords {
  position: absolute;
  left: 4%;
  bottom: 20px;
  color: #63769a;
  font-size: 9px;
  letter-spacing: 0.15em;
  z-index: 2;
}
.preview {
  position: absolute;
  left: 3%;
  top: 43%;
  width: clamp(115px, 12vw, 180px);
  height: clamp(105px, 12vw, 165px);
  border: 1px solid #c6d9ff42;
  border-radius: 18px 8px 18px 18px;
  background: #162d39;
  overflow: visible;
  padding: 0;
  cursor: pointer;
  transition: 0.3s;
  z-index: 2;
}
.preview:hover { transform: translateY(-5px); }
.preview svg {
  width: 100%;
  height: 100%;
  border-radius: inherit;
  display: block;
}
.preview-btn {
  position: absolute;
  bottom: -12px;
  left: -8px;
}
.stats-section {
  padding: 60px 7% 20px;
}
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}
.primary-link {
  display: inline-flex;
  background: #17366d90;
  border-color: #94bfff;
}
.section {
  padding: 80px 7%;
  border-top: 1px solid #25314b;
  background: radial-gradient(ellipse at top right, #132c5d, #050a19 65%);
}
.section h2 {
  font-size: clamp(32px, 5.4vw, 78px);
  line-height: 0.98;
  font-weight: 300;
  letter-spacing: -0.055em;
  max-width: 900px;
  margin: 15px 0 24px;
}
.section p {
  max-width: 680px;
  color: #a6b5d0;
  line-height: 1.9;
  font-size: 15px;
}
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-top: 42px;
}
.card {
  min-height: 240px;
  padding: 26px;
  border: 1px solid rgba(194, 215, 255, 0.24);
  border-radius: 22px 6px 22px 22px;
  background: linear-gradient(140deg, #264e9230, #030b1d);
  position: relative;
  overflow: hidden;
}
.card small { color: #91b5ff; letter-spacing: 0.14em; }
.card h3 { margin: 42px 0 8px; font-size: 23px; font-weight: 400; }
.card p { font-size: 13px; }
.modal {
  position: fixed;
  inset: 0;
  z-index: 20;
  background: #020611c9;
  backdrop-filter: blur(18px);
  display: grid;
  place-items: center;
  padding: 25px;
}
.modal-body {
  width: min(760px, 100%);
  max-height: 90vh;
  overflow: auto;
  background: #08142a;
  border: 1px solid rgba(194, 215, 255, 0.24);
  padding: 40px;
  border-radius: 25px;
}
.modal-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.modal-title {
  font-size: 38px;
  font-weight: 300;
}
.modal-text {
  line-height: 1.8;
  color: #adbbd5;
}
.menu-links {
  display: grid;
}
.menu-links a {
  border-bottom: 1px solid rgba(194, 215, 255, 0.24);
  padding: 18px 0;
  font-size: clamp(22px, 4vw, 40px);
  letter-spacing: -0.04em;
  color: #eff4ff;
}
.menu-links a:hover { color: #83b4ff; }
@media (max-width: 1050px) {
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 700px) {
  .hero { min-height: 710px; padding: 16px; }
  .panels { grid-template-columns: 1fr; inset: 7px; }
  .panel:not(:first-child) { display: none; }
  .hero-status { left: 22px; top: 76px; }
  .pause-btn { top: 76px; }
  .preview { left: 24px; top: 28%; width: 100px; height: 86px; }
  .left-copy { left: 7%; width: 86%; bottom: 29%; }
  .hero-controls { bottom: 4.5%; }
  .right-copy { width: 86%; right: 7%; bottom: 11%; align-items: center; }
  .coords { display: none; }
  .cards { grid-template-columns: 1fr; }
  .stats-grid { grid-template-columns: 1fr 1fr; }
  .modal-body { padding: 22px; }
}
</style>
