<template>
  <div class="page">
    <h1 class="page-title">设备详情</h1>

    <div v-if="device">
      <p class="page-sub">{{ device.name }}（{{ device.code }}）</p>

      <!-- el-descriptions：字段一行行展示 -->
      <el-descriptions :column="2" border class="detail-desc">
        <el-descriptions-item label="设备编号">{{ device.code }}</el-descriptions-item>
        <el-descriptions-item label="设备名称">{{ device.name }}</el-descriptions-item>
        <el-descriptions-item label="类型">{{ device.type }}</el-descriptions-item>
        <el-descriptions-item label="运行状态">
          <el-tag :type="device.status === '运行中' ? 'success' : device.status === '维护中' ? 'warning' : 'danger'">
            {{ device.status }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="功率">{{ device.powerKw }} kW</el-descriptions-item>
        <el-descriptions-item label="效率">{{ device.efficiency }}%</el-descriptions-item>
        <el-descriptions-item label="地点">{{ device.location }}</el-descriptions-item>
        <el-descriptions-item label="投运日期">{{ device.installDate }}</el-descriptions-item>
        <el-descriptions-item label="简介" :span="2">{{ device.description || '暂无简介' }}</el-descriptions-item>
      </el-descriptions>

      <!-- 复用仪表盘组件展示这台设备的效率 -->
      <div class="detail-gauge">
        <EnergyGauge :value="device.efficiency" />
        <p>当前效率 {{ device.efficiency }}%</p>
      </div>

      <div class="detail-actions">
        <el-button type="primary" @click="goEdit">编辑这台设备</el-button>
        <el-button @click="goBack">返回列表</el-button>
      </div>
    </div>

    <el-empty v-else description="设备不存在或正在加载" />
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDeviceStore } from '../stores/deviceStore'
import EnergyGauge from '../components/EnergyGauge.vue'

const route = useRoute()
const router = useRouter()
const store = useDeviceStore()

// computed：按路由里的 id 从 store 取设备，store 数据变了这里跟着变
const device = computed(() => store.getById(Number(route.params.id)))

const goEdit = () => router.push(`/devices/${route.params.id}/edit`)
const goBack = () => router.push('/devices')

onMounted(() => {
  // 直接从地址栏进详情页时，store 可能是空的，先拉一次数据
  if (store.devices.length === 0) store.fetchDevices()
})
</script>

<style scoped>
.detail-desc {
  margin-bottom: 28px;
}
.detail-gauge {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-bottom: 28px;
  color: #a6b5d0;
}
.detail-actions {
  display: flex;
  gap: 10px;
}
</style>
