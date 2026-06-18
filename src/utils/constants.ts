// ============================================================
// 常量定义
// ============================================================

// Token 存储 Key
export const ACCESS_TOKEN_KEY = 'access_token'
export const REFRESH_TOKEN_KEY = 'refresh_token'

// 订单状态码
export const ORDER_STATUS = {
  PENDING_PAYMENT: 1, // 待付款
  PENDING_DELIVERY: 2, // 待发货
  PENDING_RECEIPT: 3, // 待收货
  COMPLETED: 4, // 已完成
  CANCELLED: 5, // 已取消
} as const

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS]

/** 订单状态描述映射 */
export const ORDER_STATUS_MAP: Record<number, string> = {
  1: '待付款',
  2: '待发货',
  3: '待收货',
  4: '已完成',
  5: '已取消',
}

// 订单状态 Tab（用于订单列表页）
export const ORDER_TABS = [
  { label: '全部', value: undefined },
  { label: '待付款', value: 1 },
  { label: '待发货', value: 2 },
  { label: '待收货', value: 3 },
  { label: '已完成', value: 4 },
  { label: '已取消', value: 5 },
]

// 支付方式
export const PAY_TYPE = {
  ALIPAY: 1, // 支付宝
  WECHAT: 2, // 微信支付
} as const

export type PayType = (typeof PAY_TYPE)[keyof typeof PAY_TYPE]

/** 支付方式描述映射 */
export const PAY_TYPE_MAP: Record<number, string> = {
  1: '支付宝',
  2: '微信支付',
}

// 支付状态
export const PAY_STATUS = {
  PENDING: 0, // 待支付
  SUCCESS: 1, // 成功
  FAILED: 2, // 失败
  REFUNDED: 3, // 已退款
} as const

/** 支付状态描述映射 */
export const PAY_STATUS_MAP: Record<number, string> = {
  0: '待支付',
  1: '支付成功',
  2: '支付失败',
  3: '已退款',
}

// 商品排序选项
export const SORT_OPTIONS = [
  { label: '综合', field: '', order: '' },
  { label: '价格升序', field: 'price', order: 'asc' },
  { label: '价格降序', field: 'price', order: 'desc' },
  { label: '销量优先', field: 'sales', order: 'desc' },
  { label: '最新上架', field: 'time', order: 'desc' },
]

// 订单超时时间（毫秒）：30 分钟
export const ORDER_TIMEOUT_MS = 30 * 60 * 1000

// 搜索防抖时间（毫秒）
export const SEARCH_DEBOUNCE_MS = 300
