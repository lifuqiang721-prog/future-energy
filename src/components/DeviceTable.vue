<template>
  <!-- 设备表格：Element Plus 的 el-table，数据和加载状态都由父组件传进来 -->
  <el-table :data="devices" :loading="loading" stripe style="width: 100%" empty-text="暂无符合条件的设备">
    <el-table-column prop="code" label="编号" width="90" />
    <el-table-column prop="name" label="设备名称" min-width="180" />
    <el-table-column prop="type" label="类型" width="80">
      <template #default="{ row }">
        <el-tag :type="typeTag(row.type)">{{ row.type }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="status" label="状态" width="100">
      <template #default="{ row }">
        <el-tag :type="statusTag(row.status)" effect="plain">{{ row.status }}</el-tag>
      </template>
    </el-table-column>
    <el-table-column prop="powerKw" label="功率（kW）" width="120" sortable />
    <el-table-column prop="efficiency" label="效率" width="90" sortable>
      <template #default="{ row }">{{ row.efficiency }}%</template>
    </el-table-column>
    <el-table-column prop="location" label="地点" width="130" />
    <el-table-column prop="installDate" label="投运日期" width="120" />
    <!-- 操作列用 slot：每一行的按钮都拿到当前行 row 再往外发事件 -->
    <el-table-column label="操作" width="240" fixed="right">
      <template #default="{ row }">
        <el-button size="small" @click="emit('view', row)">查看</el-button>
        <el-button size="small" type="primary" @click="emit('edit', row)">编辑</el-button>
        <el-button size="small" type="danger" @click="emit('delete', row)">删除</el-button>
        <!-- 开关：只对运行中/已停用有效，维护中不给切 -->
        <el-switch
          :model-value="row.status === '运行中'"
          :disabled="row.status === '维护中'"
          inline-prompt
          active-text="运行"
          inactive-text="停用"
          style="margin-left: 8px"
          @change="emit('toggle', row)"
        />
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup>
// props：devices 是要显示的设备数组，loading 是不是正在加载
// emits：view 查看 / edit 编辑 / delete 删除 / toggle 切换运行状态，
//        表格自己不改数据，只把“用户点了哪一行、哪个按钮”告诉父组件
defineProps({
  devices: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
})
const emit = defineEmits(['view', 'edit', 'delete', 'toggle'])

// 类型和状态对应的 el-tag 颜色
const typeTag = (type) => {
  const map = { 光伏: 'warning', 风电: '', 储能: 'success', 氢能: 'info' }
  return map[type] || ''
}
const statusTag = (status) => {
  const map = { 运行中: 'success', 维护中: 'warning', 已停用: 'danger' }
  return map[status] || 'info'
}
</script>
