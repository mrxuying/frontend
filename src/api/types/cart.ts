// ============================================================
// 购物车模块类型
// ============================================================

/** 添加购物车 */
export interface CartItemDTO {
  productId: number
  skuId: number
  quantity?: number
  selected?: boolean
}

/** 全选/取消全选 */
export interface CartSelectAllDTO {
  selected: boolean
}

// --- 响应 VO ---

/** 购物车商品项 */
export interface CartItemVO {
  productId: number
  skuId: number
  productName: string
  productImage: string
  specInfo: string // JSON 字符串
  price: number
  quantity: number
  subTotal: number
  selected: boolean
  stock: number
}

/** 购物车 */
export interface CartVO {
  items: CartItemVO[]
  totalAmount: number
  totalQuantity: number
  allSelected: boolean
}
