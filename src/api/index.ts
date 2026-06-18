import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import router from '@/router'
import { storage } from '@/utils/storage'
import { REFRESH_TOKEN_KEY } from '@/utils/constants'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 标记是否正在刷新 Token
let isRefreshing = false
// 刷新 Token 期间挂起的请求队列
let pendingRequests: Array<(token: string) => void> = []

/**
 * 处理挂起的请求
 */
function processPendingRequests(token: string) {
  pendingRequests.forEach((callback) => callback(token))
  pendingRequests = []
}

// ============================================================
// 请求拦截器
// ============================================================
http.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
    if (userStore.accessToken) {
      config.headers.Authorization = `Bearer ${userStore.accessToken}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// ============================================================
// 响应拦截器
// ============================================================
http.interceptors.response.use(
  (response) => {
    const res = response.data

    // 后端统一返回 Result<T> 结构
    if (res.code !== undefined) {
      if (res.code === 200) {
        return res.data
      }
      // 业务错误
      ElMessage.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message || '请求失败'))
    }

    // 非 Result 包装的响应，直接返回
    return res
  },
  async (error) => {
    const { config, response } = error

    // 网络错误 — 自动重试 1 次
    if (!response) {
      config._retryCount = config._retryCount || 0
      if (config._retryCount < 1) {
        config._retryCount++
        return new Promise((resolve) => setTimeout(() => resolve(http(config)), 1000))
      }
      ElMessage.error('网络异常，请稍后重试')
      return Promise.reject(error)
    }

    const { status } = response

    // 401 未授权 — Token 刷新
    if (status === 401 && !config._retry) {
      const userStore = useUserStore()
      const refreshToken = storage.get<string>(REFRESH_TOKEN_KEY)

      if (!refreshToken) {
        userStore.logout()
        router.push({ path: '/login', query: { redirect: router.currentRoute.value.fullPath } })
        return Promise.reject(error)
      }

      if (!isRefreshing) {
        isRefreshing = true
        config._retry = true

        try {
          const newToken = await userStore.refreshToken()
          processPendingRequests(newToken)
          config.headers.Authorization = `Bearer ${newToken}`
          return http(config)
        } catch {
          pendingRequests = []
          userStore.logout()
          router.push({ path: '/login', query: { redirect: router.currentRoute.value.fullPath } })
          return Promise.reject(error)
        } finally {
          isRefreshing = false
        }
      } else {
        // 正在刷新中，挂起请求
        return new Promise((resolve) => {
          pendingRequests.push((token: string) => {
            config.headers.Authorization = `Bearer ${token}`
            resolve(http(config))
          })
        })
      }
    }

    // 403 禁止访问
    if (status === 403) {
      router.push('/403')
      return Promise.reject(error)
    }

    // 500 服务器错误 — 自动重试 1 次
    if (status >= 500) {
      config._retryCount = config._retryCount || 0
      if (config._retryCount < 1) {
        config._retryCount++
        return new Promise((resolve) => setTimeout(() => resolve(http(config)), 1000))
      }
      ElMessage.error('服务器繁忙，请稍后再试')
      return Promise.reject(error)
    }

    // 其他错误
    const message = response.data?.message || `请求错误 (${status})`
    ElMessage.error(message)
    return Promise.reject(error)
  },
)

export { http }
export default http
