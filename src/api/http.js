import axios from 'axios'

// axios 实例：全项目只用这一个实例发请求，超时、请求头在这里统一管
const http = axios.create({
  baseURL: '', // 没有真实后端，接口走本地模拟 adapter（见 api/devices.js）
  timeout: 5000, // 5 秒没回就当请求失败
})

// 请求拦截器：每个请求发出去之前，先统一加一个标识头
http.interceptors.request.use(
  (config) => {
    config.headers['X-Requested-With'] = 'XMLHttpRequest'
    return config
  },
  (error) => Promise.reject(error),
)

// 响应拦截器：成功时直接把 response.data 交出去，页面不用再一层层取 .data
// 注意：这里不写任何账号、密码、密钥等敏感信息，也不接来源不明的接口
http.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error), // 失败时把错误原样抛给调用方处理
)

export default http
