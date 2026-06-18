import http from '@/api'
import type {
  UserRegisterDTO,
  UserLoginDTO,
  UserLoginVO,
  UserUpdateDTO,
  PasswordUpdateDTO,
  UserProfileVO,
  UserAddressDTO,
  UserAddressVO,
} from '@/api/types/user'

/** 用户注册 */
export function register(data: UserRegisterDTO): Promise<void> {
  return http.post('/user/register', data)
}

/** 用户登录 */
export function login(data: UserLoginDTO): Promise<UserLoginVO> {
  return http.post('/user/login', data)
}

/** 刷新 Token */
export function refreshToken(data: { refreshToken: string }): Promise<UserLoginVO> {
  return http.post('/user/refresh', data)
}

/** 获取个人信息 */
export function getProfile(): Promise<UserProfileVO> {
  return http.get('/user/profile')
}

/** 修改个人信息 */
export function updateProfile(data: UserUpdateDTO): Promise<void> {
  return http.put('/user/profile', data)
}

/** 修改密码 */
export function updatePassword(data: PasswordUpdateDTO): Promise<void> {
  return http.put('/user/password', data)
}

/** 获取收货地址列表 */
export function getAddresses(): Promise<UserAddressVO[]> {
  return http.get('/user/address')
}

/** 新增地址 */
export function addAddress(data: UserAddressDTO): Promise<number> {
  return http.post('/user/address', data)
}

/** 修改地址 */
export function updateAddress(id: number, data: UserAddressDTO): Promise<void> {
  return http.put(`/user/address/${id}`, data)
}

/** 删除地址 */
export function deleteAddress(id: number): Promise<void> {
  return http.delete(`/user/address/${id}`)
}
