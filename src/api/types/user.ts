// ============================================================
// 通用包装类型
// ============================================================

/** 后端统一返回结构 Result<T> */
export interface Result<T> {
  code: number
  message: string
  data: T
  timestamp: number
  success: boolean
}

/** 后端分页结构 PageResult<T> */
export interface PageResult<T> {
  total: number
  pageNum: number
  pageSize: number
  records: T[]
}

// ============================================================
// 用户模块类型
// ============================================================

/** 用户注册 */
export interface UserRegisterDTO {
  username: string
  password: string
  phone: string
}

/** 用户登录 */
export interface UserLoginDTO {
  username: string
  password: string
}

/** 刷新 Token */
export interface RefreshTokenDTO {
  refreshToken: string
}

/** 修改个人信息 */
export interface UserUpdateDTO {
  nickname?: string
  avatar?: string
  gender?: number // 0-未知 1-男 2-女
}

/** 修改密码 */
export interface PasswordUpdateDTO {
  oldPassword: string
  newPassword: string
}

/** 收货地址 DTO */
export interface UserAddressDTO {
  receiverName: string
  receiverPhone: string
  province: string
  city: string
  district: string
  detailAddress: string
  isDefault?: number // 0/1
}

// --- 响应 VO ---

/** 登录/刷新 Token 返回 */
export interface UserLoginVO {
  userId: number
  username: string
  nickname: string
  avatar: string
  accessToken: string
  refreshToken: string
}

/** 个人信息 */
export interface UserProfileVO {
  id: number
  username: string
  nickname: string
  phone: string // 脱敏
  avatar: string
  gender: number // 0-未知 1-男 2-女
  lastLoginTime: string
  createTime: string
}

/** 收货地址 */
export interface UserAddressVO {
  id: number
  receiverName: string
  receiverPhone: string // 脱敏
  province: string
  city: string
  district: string
  detailAddress: string
  isDefault: number
  createTime: string
}
