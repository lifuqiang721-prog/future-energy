import http from './http'

// 4 条案例，对应首页的四个场景 01-04
const mockCases = [
  {
    id: 1,
    scene: 0,
    sceneName: 'ENERGY CORE',
    title: '能量核心：高原光伏基地',
    desc: '青海格尔木光伏电站把高原强日照变成稳定电力，光伏板阵列配合储能电站，白天发电、晚上放电，一天 24 小时都能供电。',
    tags: ['光伏', '储能', '电网调峰'],
    stat: { powerKw: 85000, efficiency: 82 },
  },
  {
    id: 2,
    scene: 1,
    sceneName: 'MOLECULAR NETWORK',
    title: '分子网络：绿氢制备与输送',
    desc: '广东佛山氢能站用电解水制氢，氢气通过管道送到加氢站，氢燃料车加满一次能跑 600 公里，排放的只有水。',
    tags: ['氢能', '制氢', '零排放'],
    stat: { powerKw: 5000, efficiency: 76 },
  },
  {
    id: 3,
    scene: 2,
    sceneName: 'ENERGY FLOW',
    title: '能量流动：风电并网与调度',
    desc: '内蒙古锡林郭勒风电场的电先汇到升压站，再通过特高压线路送往东部城市，调度中心按用电高峰实时调整出力。',
    tags: ['风电', '特高压', '智能调度'],
    stat: { powerKw: 60000, efficiency: 88 },
  },
  {
    id: 4,
    scene: 3,
    sceneName: 'SUSTAINABLE FUTURE',
    title: '可持续未来：智慧城市微电网',
    desc: '浙江杭州的屋顶光伏、储能和充电桩连成一个微电网，楼宇用电先用自己的光伏，不够再从电网买，多余的卖回电网。',
    tags: ['微电网', '屋顶光伏', '充电桩'],
    stat: { powerKw: 3200, efficiency: 84 },
  },
]

// 自定义 adapter：和 devices.js 一样，用 Promise + setTimeout 模拟网络请求
const mockAdapter = (config) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        data: mockCases,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      })
    }, 300)
  })
}

// 取案例列表：真实走 axios 调用
export const getCases = () => http.get('/api/cases', { adapter: mockAdapter })
