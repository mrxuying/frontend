import http from '@/api'
import type {
  CategoryVO,
  ProductDetailVO,
  ProductQueryDTO,
  ProductSearchDTO,
  ProductReviewVO,
  ProductPageResult,
} from '@/api/types/product'

/** 获取分类树 */
export function getCategories(): Promise<CategoryVO[]> {
  return http.get('/categories')
}

/** 获取商品列表（分页+筛选+排序） */
export function getProducts(params: ProductQueryDTO): Promise<ProductPageResult> {
  return http.get('/products', { params })
}

/** 获取商品详情 */
export function getProductDetail(id: number): Promise<ProductDetailVO> {
  return http.get(`/products/${id}`)
}

/** 搜索商品 */
export function searchProducts(params: ProductSearchDTO): Promise<ProductPageResult> {
  return http.get('/products/search', { params })
}

/** 获取商品评价列表 */
export function getProductReviews(id: number): Promise<ProductReviewVO[]> {
  return http.get(`/products/${id}/reviews`)
}
