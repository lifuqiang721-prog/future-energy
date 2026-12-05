import { defineStore } from 'pinia'
import { getDevices, createDevice as apiCreate, updateDevice as apiUpdate, deleteDevice as apiDelete } from '../api/devices'

// localStorage 的 key：设备数据存在浏览器本地，刷新页面也不会丢
const STORAGE_KEY = 'energy-devices-v1'

// 8 条初始模拟数据：字段和任务书要求的设备管理业务对应
const seedDevices = [
  { id: 1, code: 'EN-001', name: '光伏电站-青海格尔木', type: '光伏', status: '运行中', powerKw: 85000, efficiency: 82, location: '青海格尔木', installDate: '2023-05-18', description: '高原大型地面光伏电站，日照充足，年发电量稳定。' },
  { id: 2, code: 'EN-002', name: '风电场-内蒙古锡林郭勒', type: '风电', status: '运行中', powerKw: 60000, efficiency: 88, location: '内蒙古锡林郭勒', installDate: '2022-09-10', description: '草原风电场，风机 40 台，配套升压站一座。' },
  { id: 3, code: 'EN-003', name: '储能电站-江苏常州', type: '储能', status: '运行中', powerKw: 20000, efficiency: 91, location: '江苏常州', installDate: '2024-03-22', description: '磷酸铁锂储能电站，参与电网调峰调频。' },
  { id: 4, code: 'EN-004', name: '氢能站-广东佛山', type: '氢能', status: '维护中', powerKw: 5000, efficiency: 76, location: '广东佛山', installDate: '2023-11-05', description: '加氢站与制氢一体站，目前停机检修制氢设备。' },
  { id: 5, code: 'EN-005', name: '光伏屋顶-浙江杭州', type: '光伏', status: '运行中', powerKw: 3200, efficiency: 84, location: '浙江杭州', installDate: '2024-06-30', description: '工商业屋顶分布式光伏，自发自用、余电上网。' },
  { id: 6, code: 'EN-006', name: '风电场-新疆哈密', type: '风电', status: '运行中', powerKw: 75000, efficiency: 86, location: '新疆哈密', installDate: '2022-04-12', description: '戈壁风电基地，大风期满发小时数高。' },
  { id: 7, code: 'EN-007', name: '储能电站-山东济南', type: '储能', status: '已停用', powerKw: 15000, efficiency: 68, location: '山东济南', installDate: '2023-02-14', description: '早期示范项目，电池衰减严重，已停用待改造。' },
  { id: 8, code: 'EN-008', name: '氢能站-上海临港', type: '氢能', status: '运行中', powerKw: 8000, efficiency: 79, location: '上海临港', installDate: '2024-08-19', description: '临港新片区氢能示范站，服务氢燃料物流车队。' },
]

// Pinia：设备全局状态，所有页面共用这一份设备数据
export const useDeviceStore = defineStore('device', {
  state: () => ({
    devices: [], // 设备列表
    loading: false, // 正在加载时显示骨架/加载动画
    keyword: '', // 搜索关键词
    typeFilter: '', // 类型筛选：光伏/风电/储能/氢能
    statusFilter: '', // 状态筛选：运行中/维护中/已停用
  }),

  getters: {
    // 按 id 查一条设备，路由守卫和详情页都用它
    getById: (state) => (id) => state.devices.find((d) => d.id === id),

    // 过滤后的设备：关键词搜名字/编号/地点，类型和状态下拉筛选
    // computed：只有 devices、keyword、typeFilter、statusFilter 变了才重新算
    filteredDevices(state) {
      const keyword = state.keyword.trim().toLowerCase()
      return state.devices.filter((device) => {
        const matchKeyword =
          !keyword ||
          device.name.toLowerCase().includes(keyword) ||
          device.code.toLowerCase().includes(keyword) ||
          device.location.includes(keyword)
        const matchType = !state.typeFilter || device.type === state.typeFilter
        const matchStatus = !state.statusFilter || device.status === state.statusFilter
        return matchKeyword && matchType && matchStatus
      })
    },

    // 首页和可持续页用的统计卡片数据
    stats(state) {
      const total = state.devices.length
      const running = state.devices.filter((d) => d.status === '运行中').length
      const totalPower = state.devices.reduce((sum, d) => sum + d.powerKw, 0)
      const avgEfficiency = total
        ? Math.round(state.devices.reduce((sum, d) => sum + d.efficiency, 0) / total)
        : 0
      return { total, running, totalPower, avgEfficiency }
    },

    // 总功率（千瓦），单独一个 getter 方便别处直接取
    totalPower: (state) => state.devices.reduce((sum, d) => sum + d.powerKw, 0),
  },

  actions: {
    // 把当前列表写进 localStorage
    saveToStorage() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.devices))
    },

    // 拉取设备：先读本地缓存，没有再走接口拿 8 条初始数据
    // ES9：async/await + Promise（setTimeout 包一层就是 Promise，用来模拟 300ms 网络延迟）
    async fetchDevices() {
      this.loading = true
      try {
        await new Promise((resolve) => setTimeout(resolve, 300))
        const cached = localStorage.getItem(STORAGE_KEY)
        if (cached) {
          this.devices = JSON.parse(cached)
        } else {
          // 真实走 axios 接口拿数据，不是直接 return 写死的数据
          this.devices = await getDevices()
          this.saveToStorage()
        }
      } finally {
        this.loading = false
      }
    },

    // 新增：调接口，成功后把返回的设备推进列表并存本地
    async createDevice(payload) {
      // 对象扩展运算符 {...}：复制一份再补 id，不直接改传进来的表单对象
      const created = await apiCreate({ ...payload })
      this.devices.push(created)
      this.saveToStorage()
      return created
    },

    // 修改：调接口，成功后用新数据替换列表里那一条
    async updateDevice(id, payload) {
      const updated = await apiUpdate(id, { ...payload })
      const index = this.devices.findIndex((d) => d.id === id)
      if (index !== -1) {
        this.devices[index] = updated
        this.saveToStorage()
      }
      return updated
    },

    // 删除：调接口，成功后从列表里去掉
    async removeDevice(id) {
      await apiDelete(id)
      this.devices = this.devices.filter((d) => d.id !== id)
      this.saveToStorage()
    },

    // 切换运行状态：运行中 <-> 已停用，维护中的设备不参与一键切换
    async toggleStatus(device) {
      const nextStatus = device.status === '运行中' ? '已停用' : '运行中'
      await this.updateDevice(device.id, { ...device, status: nextStatus })
    },
  },
})

// 导出一份初始数据给 api 层当模拟后端用
export { seedDevices }
