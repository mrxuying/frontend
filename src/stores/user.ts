import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { storage } from '@/utils/storage'
import { REFRESH_TOKEN_KEY } from '@/utils/constants'
import http from '@/api'
import type { UserLoginDTO, UserRegisterDTO, UserUpdateDTO, PasswordUpdateDTO } from '@/api/types/user'
import type { UserLoginVO, UserProfileVO } from '@/api/types/user'

export const useUserStore = defineStore('user', () => {
  // --- State ---
  const userId = ref<number | null>(null)
  const username = ref<string | null>(null)
  const nickname = ref<string | null>(null)
  const avatar = ref<string | null>(null)
  const accessToken = ref<string | null>(null)

  // --- Getters ---
  const isLoggedIn = computed(() => !!accessToken.value)

  // --- Actions ---

  /** 用户注册 */
  async function register(data: UserRegisterDTO): Promise<void> {
    await http.post('/user/register', data)
  }

  /** 用户登录 */
  async function login(data: UserLoginDTO): Promise<void> {
    const res = await http.post<unknown, UserLoginVO>('/user/login', data)
    setAuth(res)
  }

  /** 刷新 Token */
  async function refreshToken(): Promise<string> {
    const refreshTokenValue = storage.get<string>(REFRESH_TOKEN_KEY)
    if (!refreshTokenValue) {
      throw new Error('Refresh token not found')
    }
    const res = await http.post<unknown, UserLoginVO>('/user/refresh', {
      refreshToken: refreshTokenValue,
    })
    setAuth(res)
    return res.accessToken
  }

  /** 设置认证信息 */
  function setAuth(data: UserLoginVO): void {
    userId.value = data.userId
    username.value = data.username
    nickname.value = data.nickname
    avatar.value = data.avatar
    accessToken.value = data.accessToken
    storage.set(REFRESH_TOKEN_KEY, data.refreshToken)
  }

  /** 退出登录 */
  function logout(): void {
    userId.value = null
    username.value = null
    nickname.value = null
    avatar.value = null
    accessToken.value = null
    storage.remove(REFRESH_TOKEN_KEY)
  }

  /** 获取个人信息 */
  async function fetchProfile(): Promise<UserProfileVO> {
    const res = await http.get<unknown, UserProfileVO>('/user/profile')
    nickname.value = res.nickname
    avatar.value = res.avatar
    return res
  }

  /** 更新个人信息 */
  async function updateProfile(data: UserUpdateDTO): Promise<void> {
    await http.put('/user/profile', data)
    if (data.nickname !== undefined) nickname.value = data.nickname
    if (data.avatar !== undefined) avatar.value = data.avatar
  }

  /** 修改密码 */
  async function updatePassword(data: PasswordUpdateDTO): Promise<void> {
    await http.put('/user/password', data)
  }

  /** 从 localStorage 恢复登录态 */
  function restoreSession(): void {
    const token = storage.get<string>(REFRESH_TOKEN_KEY)
    if (token) {
      // 仅恢复 refreshToken，accessToken 需通过 refresh 获取
      // 页面初始化时由路由守卫尝试刷新
    }
  }

  return {
    // State
    userId,
    username,
    nickname,
    avatar,
    accessToken,
    // Getters
    isLoggedIn,
    // Actions
    register,
    login,
    refreshToken,
    logout,
    fetchProfile,
    updateProfile,
    updatePassword,
    restoreSession,
  }
})
