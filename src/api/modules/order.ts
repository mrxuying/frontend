import http from '@/api'
import type {
  OrderCreateDTO,
  OrderQueryDTO,
  OrderDetailVO,
  OrderPageResult,
} from '@/api/types/order'

/** 创建订单 */
export function createOrder(data: OrderCreateDTO): Promise<string> {
  return http.post('/orders', data)
}

/** 获取订单列表 */
export function getOrders(params: OrderQueryDTO): Promise<OrderPageResult> {
  return http.get('/orders', { params })
}

/** 获取订单详情 */
export function getOrderDetail(id: number): Promise<OrderDetailVO> {
  return http.get(`/orders/${id}`)
}

/** 取消订单 */
export function cancelOrder(id: number): Promise<void> {
  return http.put(`/orders/${id}/cancel`)
}

/** 确认收货 */
export function confirmReceive(id: number): Promise<void> {
  return http.put(`/orders/${id}/confirm`)
}
