import type { PageResult } from './user'

// ============================================================
// 商品模块类型
// ============================================================

/** 商品查询参数 */
export interface ProductQueryDTO {
  pageNum?: number
  pageSize?: number
  categoryId?: number
  sortField?: string // price/sales/time
  sortOrder?: string // asc/desc
  status?: number // 0-下架 1-上架
}

/** 商品搜索参数 */
export interface ProductSearchDTO {
  pageNum?: number
  pageSize?: number
  keyword: string // 必填
}

// --- 响应 VO ---

/** 商品分类 */
export interface CategoryVO {
  id: number
  parentId: number
  name: string
  icon?: string
  sortOrder: number
  children: CategoryVO[]
}

/** 商品列表项 */
export interface ProductVO {
  id: number
  categoryId: number
  name: string
  subtitle: string
  mainImage: string
  price: number
  sales: number
  status: number
}

/** 商品详情 */
export interface ProductDetailVO {
  id: number
  categoryId: number
  name: string
  subtitle: string
  mainImage: string
  detail: string // 富文本 HTML
  price: number
  sales: number
  status: number
  skus: ProductSkuVO[]
  images: string[]
}

/** 商品 SKU */
export interface ProductSkuVO {
  id: number
  skuCode: string
  specInfo: string // JSON 字符串，需前端 JSON.parse
  price: number
  stock: number
  image: string
}

/** 商品评价 */
export interface ProductReviewVO {
  id: number
  userId: number
  rating: number // 1-5 星
  content: string
  images: string // JSON 字符串（图片数组）
  createTime: string
}

/** 商品列表分页结果 */
export type ProductPageResult = PageResult<ProductVO>
