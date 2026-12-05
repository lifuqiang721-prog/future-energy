<template>
  <div class="page">
    <h1 class="page-title">可持续未来</h1>
    <p class="page-sub">用设备管理的真实统计数据，看清洁能源是怎么一步步替代传统能源的。</p>

    <!-- 统计卡片：和首页复用同一个 StatCard 组件，数据来自 store 的 stats -->
    <div class="stats-grid">
      <StatCard>
        <template #title>设备总数</template>
        <template #value>{{ stats.total }} 台</template>
        光伏 / 风电 / 储能 / 氢能四类
      </StatCard>
      <StatCard>
        <template #title>运行中</template>
        <template #value>{{ stats.running }} 台</template>
        占比 {{ stats.total ? Math.round((stats.running / stats.total) * 100) : 0 }}%
      </StatCard>
      <StatCard>
        <template #title>总功率</template>
        <template #value>{{ (stats.totalPower / 1000).toFixed(1) }} MW</template>
        相当于约 {{ (stats.totalPower / 1000 / 0.5 / 10).toFixed(1) }} 万户家庭的用电
      </StatCard>
      <StatCard>
        <template #title>平均效率</template>
        <template #value>{{ stats.avgEfficiency }}%</template>
        储能电站效率最高，达 91%
      </StatCard>
    </div>

    <section class="section-block">
      <h2>为什么是这四类能源</h2>
      <p>
        光伏和风电负责“发电”，储能负责“存电、调峰”，氢能负责“把多余的电变成可以运走的燃料”。
        四类设备配合起来，电网才能在没有太阳、没有风的时候也稳定供电。
      </p>
    </section>

    <section class="section-block">
      <h2>下一步可以做的事</h2>
      <p>
        把已停用的储能电站改造升级、给维护中的氢能站换上新的制氢设备、继续在屋顶和空地上装光伏。
        这些操作都可以在“设备管理”页里完成：改一台设备的状态，上面这些数字会跟着变。
      </p>
      <router-link class="pill primary-link" to="/devices">去设备管理看看 →</router-link>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useDeviceStore } from '../stores/deviceStore'
import StatCard from '../components/StatCard.vue'

const store = useDeviceStore()
// computed：stats 是 store 的 getter，数据变了页面跟着变
const stats = computed(() => store.stats)

onMounted(() => {
  if (store.devices.length === 0) store.fetchDevices()
})
</script>

<style scoped>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 32px;
}
.section-block {
  padding: 28px;
  border: 1px solid rgba(194, 215, 255, 0.24);
  border-radius: 16px;
  background: linear-gradient(140deg, #264e9230, #030b1d);
  margin-bottom: 20px;
}
.section-block h2 {
  font-size: 22px;
  font-weight: 400;
  margin: 0 0 12px;
}
.section-block p {
  color: #a6b5d0;
  line-height: 1.9;
  font-size: 14px;
  margin: 0 0 14px;
}
.primary-link {
  display: inline-flex;
  background: #17366d90;
  border-color: #94bfff;
}
@media (max-width: 1050px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 700px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
