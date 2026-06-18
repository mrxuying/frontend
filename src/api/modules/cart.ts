import http from '@/api'
import type { CartItemDTO, CartVO } from '@/api/types/cart'

/** 获取购物车 */
export function getCart(): Promise<CartVO> {
  return http.get('/cart')
}

/** 添加商品到购物车 */
export function addToCart(data: CartItemDTO): Promise<void> {
  return http.post('/cart', data)
}

/** 修改商品数量（query 参数） */
export function updateQuantity(skuId: number, quantity: number): Promise<void> {
  return http.put(`/cart/${skuId}`, null, { params: { quantity } })
}

/** 删除购物车商品 */
export function removeItem(skuId: number): Promise<void> {
  return http.delete(`/cart/${skuId}`)
}

/** 全选/取消全选 */
export function selectAll(selected: boolean): Promise<void> {
  return http.put('/cart/select-all', { selected })
}
