# ENERGY / 未来能源 ——《Web前端框架技术》期末作品

## 作品简介

未来能源主题的 Web 应用：首页是 WebGL 能量星球 + 四种场景切换 + 效率仪表盘；设备管理页可以对光伏 / 风电 / 储能 / 氢能设备做新增、查看、修改、删除、搜索筛选、分页和状态切换；案例页和可持续页展示四个场景的落地案例与统计数据。数据用模拟接口 + localStorage 持久化，刷新页面也不会丢。

## 运行环境

- Node.js 18+（已验证 Node v24.22.1，npm 10.9.4）
- 不需要后端，不需要联网

## 启动步骤

```bash
npm install   # 安装依赖
npm run dev   # 启动开发服务器，浏览器打开终端里显示的地址（默认 http://localhost:5173）
npm run build # 打包，产物在 dist/ 目录
npm run preview -- --port 4173  # 预览打包后的产物
```

## 目录结构

```
energy-vue/
├── index.html                  # 入口 HTML，挂载点 #app
├── package.json                # 依赖清单（vue / vue-router / pinia / axios / element-plus）
├── vite.config.js              # Vite 配置
├── README.md                   # 本文件
├── public/favicon.svg          # 网站图标
└── src/
    ├── main.js                 # 入口：createApp + Pinia + Router + ElementPlus
    ├── App.vue                 # 顶部导航 + router-view + 页脚
    ├── assets/style.css        # 全局样式（深蓝科技风 + Element Plus 深色适配）
    ├── router/index.js         # 路由表 + beforeEach 全局守卫 + beforeEnter 独享守卫
    ├── stores/deviceStore.js   # Pinia：设备状态、过滤、统计、增删改查、localStorage
    ├── api/
    │   ├── http.js             # axios 实例 + 请求/响应拦截器
    │   ├── devices.js          # 设备接口（自定义 adapter 模拟网络）
    │   └── cases.js            # 案例接口（自定义 adapter 模拟网络）
    ├── components/             # 自封装组件（8 个）
    │   ├── PlanetCanvas.vue    # WebGL 能量星球（原单页 shader 原样复用）
    │   ├── EnergyGauge.vue     # SVG 仪表盘（createElementNS 动态生成刻度）
    │   ├── SceneTabs.vue       # 场景切换 tab（v-model）
    │   ├── DeviceTable.vue     # 设备表格（el-table，操作列 slot）
    │   ├── DeviceForm.vue      # 设备表单（el-form + 校验规则）
    │   ├── ConfirmDialog.vue   # 确认弹窗（自封装，不用 ElMessageBox）
    │   ├── StatCard.vue        # 统计卡片（默认 slot + title/value 具名 slot）
    │   └── MessageTip.vue      # 提示条（success / error / info）
    └── views/                  # 页面（6 个）
        ├── HomeView.vue            # 首页：星球 + 场景 + 仪表盘 + 统计卡片
        ├── DeviceListView.vue      # 设备列表：搜索防抖 + 筛选 + 分页 + 删除确认
        ├── DeviceFormView.vue      # 新增/编辑共用表单页
        ├── DeviceDetailView.vue    # 设备详情：el-descriptions + 仪表盘
        ├── CaseView.vue            # 应用案例：接口异步加载 + 详情弹窗
        └── SustainabilityView.vue  # 可持续：统计展示 + 文字说明
```

## 路由表

| 路由 | 页面 | 说明 |
| --- | --- | --- |
| `/` | 首页 HomeView | 星球、场景切换、仪表盘、统计卡片 |
| `/devices` | 设备列表 DeviceListView | 搜索、筛选、分页、增删改查入口 |
| `/devices/new` | 新增设备 DeviceFormView | 新增表单 |
| `/devices/:id/edit` | 编辑设备 DeviceFormView | 编辑表单，id 不存在时守卫拦截回列表 |
| `/devices/:id` | 设备详情 DeviceDetailView | 全部字段 + 效率仪表盘，id 不存在时守卫拦截回列表 |
| `/cases` | 应用案例 CaseView | 4 条案例，点卡片看详情 |
| `/sustainability` | 可持续未来 SustainabilityView | 统计数据 + 文字说明 |
| 其它地址 | 重定向到 `/` | 避免空白页 |

## 任务书踩分点落点对照表

| 任务书要求 | 落点文件与行号 |
| --- | --- |
| Vue3 + Vite 工程 | `package.json`（vue 3.5.44、vite 8.3.6）；`src/main.js:11-14`（createApp + Pinia + Router + ElementPlus） |
| 组件化开发 | `src/components/` 8 个自封装组件；`src/views/` 6 个视图 |
| 组件通信 props / emits / slot | `DeviceTable.vue`（props devices/loading，emits view/edit/delete/toggle，操作列 slot）；`StatCard.vue`（title/value 具名 slot + 默认 slot）；`ConfirmDialog.vue`（默认 slot 放提示文字） |
| v-model 双向绑定 | `SceneTabs.vue`（modelValue + update:modelValue）；`DeviceForm.vue`（modelValue）；列表页搜索框 `DeviceListView.vue` |
| 响应式、computed、watch | `src/stores/deviceStore.js:35`（filteredDevices）、`:50`（stats）；`HomeView.vue`（watch 场景换仪表盘值）；`DeviceListView.vue`（watch 搜索防抖 300ms） |
| 路由与守卫 | `src/router/index.js:13-22`（路由表）；`:44`（beforeEach：改标题 + 跳转日志）；`:17-18`（beforeEnter：id 不存在回列表） |
| Pinia 状态管理 | `src/stores/deviceStore.js` 全文件：state、getters、actions |
| Axios 网络请求 | `src/api/http.js:4`（axios 实例）、`:10`、`:20`（请求/响应拦截器）；`src/api/devices.js:54-58`、`:59`（真实走 axios + 自定义 adapter） |
| Element Plus 组件库 | `DeviceTable.vue`（el-table、el-tag、el-switch）；`DeviceForm.vue`（el-form、el-input、el-select、el-date-picker）；列表页 `el-pagination`；详情页 `el-descriptions` |
| 列表与数据展示 | `DeviceListView.vue` + `DeviceTable.vue`，初始 8 条设备 |
| 表单录入与校验 | `src/components/DeviceForm.vue`（校验规则：名称 2-20 字、编号 EN-数字、功率 1-100000、效率 0-100、投运日期不能是未来） |
| 数据增删改查 | `src/stores/deviceStore.js:90`（createDevice）、`:99`（updateDevice）、`:110`（removeDevice）、`:72`（fetchDevices）；`DeviceListView.vue`（删除用 ConfirmDialog） |
| 原生 DOM 操作 | `src/components/EnergyGauge.vue:30`（createElementNS 生成 SVG 刻度）；`PlanetCanvas.vue`（原生 canvas + pointermove/resize/requestAnimationFrame） |
| ES9 高级语法 | `let/const`、箭头函数、对象扩展运算符 `{...}`、解构、模板字符串、Promise、async/await、可选链 `?.`，各文件注释里标明；`src/stores/deviceStore.js:72-124`（async/await + Promise 模拟 300ms 延迟） |
| 数据持久化 | `src/stores/deviceStore.js:67`（localStorage，key: energy-devices-v1） |
| 代码规范与注释 | 命名见名知意，关键逻辑都有中文注释，无冗余死代码，无 console.log（WebGL 降级那一句 warn 除外） |
| 界面与体验 | `src/assets/style.css`（深蓝配色统一）；表格横向滚动（`DeviceListView.vue` 的 `.table-wrap`）；手机端导航可收起（`App.vue`） |
| 网络安全 | `src/api/http.js` 注释：不写敏感信息、不接来源不明接口；表单输入全部经过校验 |
| README | 本文件 |

## AI 使用说明

- 原单页（1 个 HTML + 说明 txt）是起点：视觉和 WebGL shader 从原单页复用，`PlanetCanvas.vue` 里的顶点/片元着色器与原文件逐字一致。
- Vue 工程结构、路由、Pinia、Axios、表单校验等代码在 AI 协助下按任务书重写，关键逻辑都加了中文注释，答辩时能逐段讲清。
- 模拟数据、文案均为原创编写，图片素材全部用代码绘制（SVG/WebGL），没有使用来源不明的图片。

## 不足与改进

- 没有真实后端，接口是 axios 自定义 adapter 模拟的，换真实后端时只要把 `src/api/devices.js` / `src/api/cases.js` 里的 adapter 换成真实地址即可，页面和 store 不用改。
- 设备数据存在浏览器 localStorage 里，换浏览器或清缓存后会恢复成 8 条初始数据。
- 仪表盘数值是演示数据（四个场景固定为 80 / 92 / 86 / 95），接真实设备后应改为实时读数。
