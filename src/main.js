import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import './assets/style.css'
import App from './App.vue'
import router from './router'

// 入口：Vue3 全家桶在这里一次接好
// createApp 创建应用，Pinia 管全局状态，Router 管页面跳转，ElementPlus 是组件库
const app = createApp(App)
app.use(createPinia()) // Pinia：状态管理，设备数据存在 deviceStore 里
app.use(router) // VueRouter：路由，页面切换都走这里
app.use(ElementPlus) // ElementPlus：表格、表单、分页等组件
app.mount('#app')
