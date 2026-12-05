<template>
  <!-- 仪表盘：SVG 仪表，刻度线是 JS 用原生 DOM 方法动态生成的 -->
  <svg class="gauge" viewBox="0 0 160 160" role="img" aria-label="演示效率">
    <circle cx="80" cy="80" r="77" fill="#050b2290" stroke="#92b1ff35" />
    <circle cx="80" cy="80" r="61" fill="none" stroke="#91acdb35" />
    <!-- 刻度线容器，JS 在这里 append 80 根线 -->
    <g ref="ticksRef"></g>
    <text ref="percentRef" x="80" y="88" fill="#f1f5ff" text-anchor="middle" font-size="31" font-weight="300">0%</text>
    <text x="80" y="105" text-anchor="middle" font-size="8" fill="#a6b9de" letter-spacing="1.5">DEMO DATA</text>
  </svg>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'

// props：父组件传一个 0-100 的效率值
const props = defineProps({
  value: { type: Number, default: 80 },
})

const ticksRef = ref(null)
const percentRef = ref(null)

// 原生 DOM 操作：用 document.createElementNS 创建 SVG 刻度线
// SVG 元素必须用 createElementNS 造，普通的 createElement 画不出来
const buildTicks = () => {
  const svgNs = 'http://www.w3.org/2000/svg'
  for (let i = 0; i < 80; i++) {
    const angle = (i / 80) * Math.PI * 2 - Math.PI / 2
    const line = document.createElementNS(svgNs, 'line')
    const inner = i % 5 === 0 ? 65 : 69
    // 每 5 根加长一根，区分大小刻度
    line.setAttribute('x1', 80 + Math.cos(angle) * inner)
    line.setAttribute('y1', 80 + Math.sin(angle) * inner)
    line.setAttribute('x2', 80 + Math.cos(angle) * 74)
    line.setAttribute('y2', 80 + Math.sin(angle) * 74)
    line.setAttribute('stroke', '#253657')
    line.setAttribute('stroke-width', i % 5 === 0 ? 1.8 : 1)
    ticksRef.value.appendChild(line)
  }
}

// 根据当前值点亮刻度：亮起来的根数 = value 的 80%
const paintTicks = (val) => {
  if (!ticksRef.value || !percentRef.value) return
  percentRef.value.textContent = `${val}%`
  const litCount = Math.round(val * 0.8)
  ;[...ticksRef.value.children].forEach((el, i) => {
    el.setAttribute('stroke', i < litCount ? '#a9c2f0' : '#253657')
  })
}

onMounted(() => {
  buildTicks()
  paintTicks(props.value)
})

// watch：值变了就重画刻度，computed 的思路——值驱动显示
watch(
  () => props.value,
  (val) => paintTicks(val),
)
</script>

<style scoped>
.gauge {
  width: clamp(106px, 10.5vw, 170px);
  height: auto;
  overflow: visible;
}
</style>
