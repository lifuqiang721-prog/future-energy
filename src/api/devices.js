import http from './http'
import { seedDevices } from '../stores/deviceStore'

// 模拟后端数据库：深拷贝一份初始数据，接口改的就是这一份
// ES9：对象扩展运算符 {...} 做深拷贝，避免改到 store 里的初始数据
let mockDb = seedDevices.map((d) => ({ ...d }))

// 自定义 adapter：axios 发请求时不再发真实网络请求，而是走这里
// 返回一个 Promise，setTimeout 300ms 后再回数据，模拟真实网络延迟
const mockAdapter = (config) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const { method, url, data } = config
      // ES9：可选链 + 模板字符串
      const id = Number(url?.split('/').pop())
      let result = null

      if (method === 'get' && url === '/api/devices') {
        result = mockDb
      } else if (method === 'get' && url.startsWith('/api/devices/')) {
        result = mockDb.find((d) => d.id === id) || null
      } else if (method === 'post' && url === '/api/devices') {
        // 新增：id 取当前最大 id + 1
        const body = JSON.parse(data)
        const newDevice = { ...body, id: Math.max(...mockDb.map((d) => d.id)) + 1 }
        mockDb.push(newDevice)
        result = newDevice
      } else if (method === 'put' && url.startsWith('/api/devices/')) {
        const body = JSON.parse(data)
        const index = mockDb.findIndex((d) => d.id === id)
        if (index !== -1) {
          mockDb[index] = { ...mockDb[index], ...body, id }
          result = mockDb[index]
        }
      } else if (method === 'delete' && url.startsWith('/api/devices/')) {
        mockDb = mockDb.filter((d) => d.id !== id)
        result = { success: true }
      }

      // 按 axios 响应格式回数据：拦截器会取 response.data 交出去
      resolve({
        data: result,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      })
    }, 300)
  })
}

// 以下 5 个函数全部真实走 axios 调用（http.get/post/put/delete + adapter），
// 不是直接 return 模拟数据，这样 Axios 的拦截器、超时、错误处理都真实跑了一遍
export const getDevices = () => http.get('/api/devices', { adapter: mockAdapter })
export const getDevice = (id) => http.get(`/api/devices/${id}`, { adapter: mockAdapter })
export const createDevice = (payload) => http.post('/api/devices', payload, { adapter: mockAdapter })
export const updateDevice = (id, payload) => http.put(`/api/devices/${id}`, payload, { adapter: mockAdapter })
export const deleteDevice = (id) => http.delete(`/api/devices/${id}`, { adapter: mockAdapter })
