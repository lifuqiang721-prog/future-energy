<template>
  <div class="page">
    <h1 class="page-title">设备管理</h1>
    <p class="page-sub">光伏 / 风电 / 储能 / 氢能设备的新增、查看、修改、删除都在这里。</p>

    <!-- 操作反馈提示条 -->
    <MessageTip :type="tipType" :message="tipText" />

    <!-- 搜索 + 筛选 + 新增 -->
    <div class="toolbar">
      <el-input v-model="searchInput" placeholder="搜索名称 / 编号 / 地点" clearable style="width: 260px" />
      <el-select v-model="store.typeFilter" placeholder="全部类型" clearable style="width: 130px">
        <el-option label="光伏" value="光伏" />
        <el-option label="风电" value="风电" />
        <el-option label="储能" value="储能" />
        <el-option label="氢能" value="氢能" />
      </el-select>
      <el-select v-model="store.statusFilter" placeholder="全部状态" clearable style="width: 130px">
        <el-option label="运行中" value="运行中" />
        <el-option label="维护中" value="维护中" />
        <el-option label="已停用" value="已停用" />
      </el-select>
      <el-button type="primary" @click="goNew">+ 新增设备</el-button>
    </div>

    <!-- 复用 StatCard 做一行小统计 -->
    <div class="mini-stats">
      <StatCard>
        <template #title>当前筛选结果</template>
        <template #value>{{ filteredDevices.length }} 台</template>
      </StatCard>
      <StatCard>
        <template #title>运行中</template>
        <template #value>{{ store.stats.running }} 台</template>
      </StatCard>
      <StatCard>
        <template #title>总功率</template>
        <template #value>{{ (store.stats.totalPower / 1000).toFixed(1) }} MW</template>
      </StatCard>
    </div>

    <!-- 表格横向滚动：手机上表格不被挤坏，可以左右滑着看 -->
    <div class="table-wrap">
      <DeviceTable
        :devices="pagedDevices"
        :loading="store.loading"
        @view="goDetail"
        @edit="goEdit"
        @delete="askDelete"
        @toggle="onToggle"
      />
    </div>

    <!-- 分页：每页 5 条，用 computed 切片 -->
    <el-pagination
      v-model:current-page="page"
      :page-size="pageSize"
      :total="filteredDevices.length"
      layout="prev, pager, next, total"
      class="pager"
      @current-change="onPageChange"
    />

    <!-- 空状态：筛选后一条都没有时提示 -->
    <el-empty v-if="!store.loading && filteredDevices.length === 0" description="没有找到符合条件的设备，换个关键词试试" />

    <!-- 删除确认：自封装弹窗，不是 ElMessageBox -->
    <ConfirmDialog v-model:visible="confirmVisible" title="确认删除" @confirm="onConfirmDelete">
      确定要删除设备 <strong>{{ deletingDevice?.name }}</strong>（{{ deletingDevice?.code }}）吗？删除后无法恢复。
    </ConfirmDialog>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useDeviceStore } from '../stores/deviceStore'
import DeviceTable from '../components/DeviceTable.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import StatCard from '../components/StatCard.vue'
import MessageTip from '../components/MessageTip.vue'

const router = useRouter()
const store = useDeviceStore()

// 搜索框：v-model 绑本地输入，watch 做防抖——停 300ms 没打字才真正去搜
const searchInput = ref('')
let searchTimer = null
watch(searchInput, (val) => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    store.keyword = val
    page.value = 1 // 换了搜索条件就回到第 1 页
  }, 300)
})

// 筛选条件一变也回到第 1 页
watch(
  () => [store.typeFilter, store.statusFilter],
  () => { page.value = 1 },
)

// computed：过滤后的设备，store 里算好，这里直接取
const filteredDevices = computed(() => store.filteredDevices)

// 分页：每页 5 条，computed 按页码切片
const page = ref(1)
const pageSize = 5
const pagedDevices = computed(() => {
  const start = (page.value - 1) * pageSize
  return filteredDevices.value.slice(start, start + pageSize)
})
const onPageChange = (val) => { page.value = val }

// 提示条
const tipType = ref('info')
const tipText = ref('')
const showTip = (type, text) => {
  tipType.value = type
  tipText.value = text
}

// 跳转：查看 / 编辑 / 新增
const goDetail = (row) => router.push(`/devices/${row.id}`)
const goEdit = (row) => router.push(`/devices/${row.id}/edit`)
const goNew = () => router.push('/devices/new')

// 切换运行状态
const onToggle = async (row) => {
  await store.toggleStatus(row)
  ElMessage.success(`设备 ${row.name} 已切换为 ${row.status === '运行中' ? '已停用' : '运行中'}`)
  showTip('success', `设备 ${row.name} 的状态已更新。`)
}

// 删除：先弹确认框，点了确定才真删
const confirmVisible = ref(false)
const deletingDevice = ref(null)
const askDelete = (row) => {
  deletingDevice.value = row
  confirmVisible.value = true
}
const onConfirmDelete = async () => {
  if (!deletingDevice.value) return
  const name = deletingDevice.value.name
  await store.removeDevice(deletingDevice.value.id)
  ElMessage.success(`已删除设备 ${name}`)
  showTip('success', `设备 ${name} 已删除。`)
  deletingDevice.value = null
  // 删完如果当前页空了，往前翻一页
  if (pagedDevices.value.length === 0 && page.value > 1) page.value -= 1
}

onMounted(() => {
  if (store.devices.length === 0) store.fetchDevices()
})
</script>

<style scoped>
.toolbar {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
  margin-bottom: 20px;
}
.mini-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}
.table-wrap {
  overflow-x: auto;
  border: 1px solid rgba(194, 215, 255, 0.24);
  border-radius: 12px;
}
.pager {
  margin-top: 18px;
  justify-content: center;
}
@media (max-width: 700px) {
  .mini-stats {
    grid-template-columns: 1fr;
  }
}
</style>
