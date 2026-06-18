import type { PageResult } from './user'

// ============================================================
// 订单模块类型
// 状态: 1-待付款 2-待发货 3-待收货 4-已完成 5-已取消
// ============================================================

/** 创建订单 */
export interface OrderCreateDTO {
  addressId: number
  remark?: string
}

/** 订单查询参数 */
export interface OrderQueryDTO {
  pageNum?: number
  pageSize?: number
  status?: number // 1-5
}

// --- 响应 VO ---

/** 订单列表项 */
export interface OrderVO {
  id: number
  orderNo: string
  status: number
  statusDesc: string
  payAmount: number
  payType: number
  createTime: string
}

/** 订单详情 */
export interface OrderDetailVO {
  id: number
  orderNo: string
  status: number
  statusDesc: string
  totalAmount: number
  discountAmount: number
  freightAmount: number
  payAmount: number
  payType: number
  receiverName: string
  receiverPhone: string
  receiverAddress: string
  deliveryCompany: string
  deliveryNo: string
  deliveryTime: string
  paymentTime: string
  createTime: string
  remark: string
  items: OrderItemVO[]
}

/** 订单商品项 */
export interface OrderItemVO {
  productId: number
  skuId: number
  productName: string
  productImage: string
  specInfo: string // JSON 字符串
  price: number
  quantity: number
  totalAmount: number
}

/** 订单列表分页结果 */
export type OrderPageResult = PageResult<OrderVO>
