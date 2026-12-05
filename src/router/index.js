import { createRouter, createWebHistory } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useDeviceStore } from '../stores/deviceStore'
import HomeView from '../views/HomeView.vue'
import DeviceListView from '../views/DeviceListView.vue'
import DeviceFormView from '../views/DeviceFormView.vue'
import DeviceDetailView from '../views/DeviceDetailView.vue'
import CaseView from '../views/CaseView.vue'
import SustainabilityView from '../views/SustainabilityView.vue'

// 路由表：一个路由就是一个页面，name 是路由的名字，跳转时可以用名字跳
const routes = [
  { path: '/', name: 'Home', component: HomeView, meta: { title: '首页 - ENERGY 未来能源' } },
  { path: '/devices', name: 'DeviceList', component: DeviceListView, meta: { title: '设备管理 - ENERGY 未来能源' } },
  // 新增和编辑共用一个表单页，靠路由区分：/devices/new 是新增
  { path: '/devices/new', name: 'DeviceNew', component: DeviceFormView, meta: { title: '新增设备 - ENERGY 未来能源' } },
  { path: '/devices/:id/edit', name: 'DeviceEdit', component: DeviceFormView, meta: { title: '编辑设备 - ENERGY 未来能源' }, beforeEnter: checkDeviceExists },
  { path: '/devices/:id', name: 'DeviceDetail', component: DeviceDetailView, meta: { title: '设备详情 - ENERGY 未来能源' }, beforeEnter: checkDeviceExists },
  { path: '/cases', name: 'Case', component: CaseView, meta: { title: '应用案例 - ENERGY 未来能源' } },
  { path: '/sustainability', name: 'Sustainability', component: SustainabilityView, meta: { title: '可持续未来 - ENERGY 未来能源' } },
  // 其它地址都回到首页，避免出现空白页
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(), // history 模式：地址栏是正常路径，没有 # 号
  routes,
})

// 路由独享守卫 beforeEnter：只对详情页和编辑页生效
// 作用：地址栏里写的 id 如果不存在，不让进，直接跳回列表页并提示
// 注意：函数声明会提升，所以写在路由表下面也能被上面的 beforeEnter 用到
function checkDeviceExists(to) {
  const store = useDeviceStore()
  const device = store.getById(Number(to.params.id))
  if (!device) {
    ElMessage.warning(`编号为 ${to.params.id} 的设备不存在，已返回设备列表`)
    return { name: 'DeviceList' }
  }
  return true
}

// 全局前置守卫 beforeEach：每次跳转前都会先跑这里
router.beforeEach((to, from) => {
  // 1. 换页面标题，浏览器标签页上显示当前页面的名字
  document.title = to.meta?.title || 'ENERGY / 未来能源'
  // 2. 记录跳转日志（存在 sessionStorage 里，关闭浏览器就清空）
  // ES9 解构 + 模板字符串
  const log = JSON.parse(sessionStorage.getItem('energy-route-log') || '[]')
  log.push({ from: from.path, to: to.path, time: new Date().toLocaleString() })
  sessionStorage.setItem('energy-route-log', JSON.stringify(log.slice(-20))) // 只留最近 20 条
  return true // 返回 true 表示放行
})

export default router
