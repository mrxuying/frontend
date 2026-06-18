<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import ImageCarousel from '@/components/common/ImageCarousel.vue'
import SkeletonLoader from '@/components/common/SkeletonLoader.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { getProductDetail, getProductReviews } from '@/api/modules/product'
import { useCartStore } from '@/stores/cart'
import { useUserStore } from '@/stores/user'
import { formatPrice, formatNumber } from '@/utils/format'
import { parseSpecInfo, parseReviewImages } from '@/utils/spec-parser'
import { sanitizeHtml } from '@/utils/sanitize'
import { formatDate } from '@/utils/format'
import type { ProductDetailVO, ProductReviewVO } from '@/api/types/product'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()
const userStore = useUserStore()

// 商品数据
const product = ref<ProductDetailVO | null>(null)
const reviews = ref<ProductReviewVO[]>([])
const loading = ref(false)
const loadingReviews = ref(false)

// 规格选择
const selectedSpecs = ref<Record<string, string>>({})
const quantity = ref(1)

// Tab 切换
const activeTab = ref('detail')

// 解析后的 SKU 规格信息
const parsedSkus = computed(() => {
  if (!product.value) return []
  return product.value.skus.map((sku) => ({
    ...sku,
    specMap: parseSpecInfo(sku.specInfo),
  }))
})

// 规格维度列表
const specDimensions = computed(() => {
  const dimMap = new Map<string, Set<string>>()
  for (const sku of parsedSkus.value) {
    for (const [key, value] of Object.entries(sku.specMap)) {
      if (!dimMap.has(key)) dimMap.set(key, new Set())
      dimMap.get(key)!.add(value)
    }
  }
  return Array.from(dimMap.entries()).map(([name, values]) => ({
    name,
    values: Array.from(values),
  }))
})

// 当前选中的 SKU
const selectedSku = computed(() => {
  if (!product.value) return null
  return parsedSkus.value.find((sku) => {
    return Object.entries(selectedSpecs.value).every(
      ([key, value]) => sku.specMap[key] === value,
    )
  }) || null
})

// 展示价格（选中 SKU 的价格或最低价）
const displayPrice = computed(() => {
  if (selectedSku.value) {
    return formatPrice(selectedSku.value.price)
  }
  if (product.value) {
    return formatPrice(product.value.price)
  }
  return '¥0.00'
})

// 库存
const currentStock = computed(() => {
  return selectedSku.value?.stock ?? 0
})

// 是否所有规格都已选择
const allSpecsSelected = computed(() => {
  return specDimensions.value.every((dim) => selectedSpecs.value[dim.name])
})

// 图片列表
const imageList = computed(() => {
  if (!product.value) return []
  const images = product.value.images.length > 0 ? product.value.images : [product.value.mainImage]
  if (selectedSku.value?.image) {
    // 如果有 SKU 图片且与主图不同，替换第一张
    const skuImg = selectedSku.value.image
    if (!images.includes(skuImg)) {
      return [skuImg, ...images]
    }
  }
  return images
})

// 初始化规格选择
function initSpecs() {
  selectedSpecs.value = {}
  quantity.value = 1
}

// 选择规格值
function selectSpec(dimName: string, value: string) {
  const newSpecs = { ...selectedSpecs.value }
  if (newSpecs[dimName] === value) {
    delete newSpecs[dimName]
  } else {
    newSpecs[dimName] = value
  }
  selectedSpecs.value = newSpecs
}

// 检查规格值是否可选（是否有对应 SKU）
function isSpecValueAvailable(dimName: string, value: string): boolean {
  // 构建当前选择 + 目标值，检查是否有匹配 SKU
  const testSpecs = { ...selectedSpecs.value, [dimName]: value }
  return parsedSkus.value.some((sku) =>
    Object.entries(testSpecs).every(([k, v]) => sku.specMap[k] === v),
  )
}

// 数量变化
function onQuantityChange(val: number) {
  if (val < 1) quantity.value = 1
  else if (val > currentStock.value) quantity.value = currentStock.value
}

// 加入购物车
async function handleAddToCart() {
  if (!userStore.isLoggedIn) {
    router.push({ path: '/login', query: { redirect: route.fullPath } })
    return
  }
  if (!selectedSku.value) {
    ElMessage.warning('请选择完整的规格')
    return
  }
  try {
    await cartStore.addToCart({
      productId: product.value!.id,
      skuId: selectedSku.value.id,
      quantity: quantity.value,
      selected: true,
    })
    ElMessage.success('已加入购物车')
  } catch {
    // 拦截器统一处理
  }
}

// 立即购买
async function handleBuyNow() {
  if (!userStore.isLoggedIn) {
    router.push({ path: '/login', query: { redirect: route.fullPath } })
    return
  }
  if (!selectedSku.value) {
    ElMessage.warning('请选择完整的规格')
    return
  }
  try {
    await cartStore.addToCart({
      productId: product.value!.id,
      skuId: selectedSku.value.id,
      quantity: quantity.value,
      selected: true,
    })
    router.push('/checkout')
  } catch {
    // 拦截器统一处理
  }
}

// 获取数据
async function fetchProduct() {
  const id = Number(route.params.id)
  if (!id) return
  loading.value = true
  try {
    product.value = await getProductDetail(id)
    initSpecs()
  } catch {
    // 拦截器统一处理
  } finally {
    loading.value = false
  }
}

async function fetchReviews() {
  if (!product.value) return
  loadingReviews.value = true
  try {
    reviews.value = await getProductReviews(product.value.id)
  } catch {
    // 拦截器统一处理
  } finally {
    loadingReviews.value = false
  }
}

// 星级渲染
function renderStars(rating: number): string {
  return '★'.repeat(rating) + '☆'.repeat(5 - rating)
}

// 监听 Tab
watch(activeTab, (tab) => {
  if (tab === 'reviews' && reviews.value.length === 0) {
    fetchReviews()
  }
})

// 监听路由参数变化
watch(
  () => route.params.id,
  () => {
    fetchProduct()
  },
)

onMounted(() => {
  fetchProduct()
})
</script>

<template>
  <div class="product-detail-page">
    <SkeletonLoader v-if="loading" type="detail" />

    <template v-else-if="product">
      <!-- 面包屑 -->
      <div class="product-detail-page__breadcrumb">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
          <el-breadcrumb-item
            :to="{ name: 'product-list', query: { categoryId: String(product.categoryId) } }"
          >
            商品列表
          </el-breadcrumb-item>
          <el-breadcrumb-item>{{ product.name }}</el-breadcrumb-item>
        </el-breadcrumb>
      </div>

      <!-- 商品信息区 -->
      <div class="product-info">
        <!-- 图片轮播 -->
        <div class="product-info__gallery">
          <ImageCarousel :images="imageList" height="420px" />
        </div>

        <!-- 商品元信息 -->
        <div class="product-info__meta">
          <h1 class="product-name">{{ product.name }}</h1>
          <p v-if="product.subtitle" class="product-subtitle">{{ product.subtitle }}</p>

          <div class="product-price">
            <span class="price-text price-text--large">{{ displayPrice }}</span>
          </div>

          <div class="product-sales">
            已售 {{ formatNumber(product.sales) }} 件
          </div>

          <!-- 规格选择 -->
          <div
            v-for="dim in specDimensions"
            :key="dim.name"
            class="spec-group"
          >
            <span class="spec-group__label">{{ dim.name }}：</span>
            <div class="spec-group__values">
              <span
                v-for="val in dim.values"
                :key="val"
                :class="[
                  'spec-value',
                  {
                    'spec-value--active': selectedSpecs[dim.name] === val,
                    'spec-value--disabled': !isSpecValueAvailable(dim.name, val),
                  },
                ]"
                @click="isSpecValueAvailable(dim.name, val) && selectSpec(dim.name, val)"
              >
                {{ val }}
              </span>
            </div>
          </div>

          <!-- 库存提示 -->
          <div v-if="allSpecsSelected" class="stock-info">
            <span v-if="currentStock > 0" class="stock-info--available">
              库存 {{ currentStock }} 件
            </span>
            <span v-else class="stock-info--soldout">暂时缺货</span>
          </div>

          <!-- 数量选择 -->
          <div class="quantity-group">
            <span class="quantity-group__label">数量：</span>
            <el-input-number
              v-model="quantity"
              :min="1"
              :max="Math.max(currentStock, 1)"
              :disabled="!allSpecsSelected || currentStock === 0"
              @change="onQuantityChange"
            />
          </div>

          <!-- 操作按钮 -->
          <div class="action-buttons">
            <el-button
              type="primary"
              size="large"
              :disabled="!allSpecsSelected || currentStock === 0"
              @click="handleAddToCart"
            >
              加入购物车
            </el-button>
            <el-button
              type="danger"
              size="large"
              :disabled="!allSpecsSelected || currentStock === 0"
              @click="handleBuyNow"
            >
              立即购买
            </el-button>
          </div>
        </div>
      </div>

      <!-- 详情 & 评价 Tab -->
      <div class="product-tabs">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="商品详情" name="detail">
            <div
              v-if="product.detail"
              class="product-tabs__detail"
              v-html="sanitizeHtml(product.detail)"
            />
            <EmptyState v-else description="暂无商品详情" />
          </el-tab-pane>
          <el-tab-pane label="商品评价" name="reviews">
            <div v-if="loadingReviews">
              <SkeletonLoader type="list" :count="5" />
            </div>
            <div v-else-if="reviews.length > 0" class="reviews-list">
              <div v-for="review in reviews" :key="review.id" class="review-item">
                <div class="review-item__header">
                  <span class="review-item__stars">{{ renderStars(review.rating) }}</span>
                  <span class="review-item__time">{{ formatDate(review.createTime) }}</span>
                </div>
                <p class="review-item__content">{{ review.content }}</p>
                <div v-if="parseReviewImages(review.images).length > 0" class="review-item__images">
                  <el-image
                    v-for="(img, idx) in parseReviewImages(review.images)"
                    :key="idx"
                    :src="img"
                    fit="cover"
                    class="review-item__img"
                    :preview-src-list="parseReviewImages(review.images)"
                  />
                </div>
              </div>
            </div>
            <EmptyState v-else description="暂无评价" />
          </el-tab-pane>
        </el-tabs>
      </div>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.product-detail-page {
  &__breadcrumb {
    margin-bottom: var(--spacing-md);
  }
}

.product-info {
  display: flex;
  gap: var(--spacing-xl);
  background: var(--bg-white);
  border-radius: 8px;
  padding: var(--spacing-lg);
  margin-bottom: var(--spacing-lg);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);

  &__gallery {
    width: 420px;
    flex-shrink: 0;
  }

  &__meta {
    flex: 1;
    min-width: 0;
  }
}

.product-name {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 var(--spacing-xs);
  line-height: 1.4;
}

.product-subtitle {
  font-size: 14px;
  color: var(--text-secondary);
  margin: 0 0 var(--spacing-md);
}

.product-price {
  background: #fef0f0;
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: 4px;
  margin-bottom: var(--spacing-sm);
}

.product-sales {
  font-size: 13px;
  color: var(--text-secondary);
  margin-bottom: var(--spacing-lg);
}

.spec-group {
  display: flex;
  align-items: flex-start;
  margin-bottom: var(--spacing-md);

  &__label {
    font-size: 13px;
    color: var(--text-secondary);
    min-width: 60px;
    padding-top: 6px;
    flex-shrink: 0;
  }

  &__values {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-sm);
  }
}

.spec-value {
  display: inline-block;
  padding: 6px 14px;
  border: 1px solid var(--border-color);
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  user-select: none;

  &:hover:not(&--disabled) {
    border-color: var(--color-primary);
    color: var(--color-primary);
  }

  &--active {
    border-color: var(--color-primary);
    color: var(--color-primary);
    background: #ecf5ff;
  }

  &--disabled {
    color: var(--text-placeholder);
    cursor: not-allowed;
    opacity: 0.5;
  }
}

.stock-info {
  margin-bottom: var(--spacing-md);
  font-size: 13px;

  &--available {
    color: var(--color-success);
  }

  &--soldout {
    color: var(--color-danger);
  }
}

.quantity-group {
  display: flex;
  align-items: center;
  margin-bottom: var(--spacing-lg);

  &__label {
    font-size: 13px;
    color: var(--text-secondary);
    margin-right: var(--spacing-sm);
  }
}

.action-buttons {
  display: flex;
  gap: var(--spacing-md);
}

.product-tabs {
  background: var(--bg-white);
  border-radius: 8px;
  padding: var(--spacing-md) var(--spacing-lg);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);

  &__detail {
    padding: var(--spacing-md) 0;

    :deep(img) {
      max-width: 100%;
    }
  }
}

.reviews-list {
  padding: var(--spacing-sm) 0;
}

.review-item {
  padding: var(--spacing-md) 0;
  border-bottom: 1px solid var(--border-color);

  &:last-child {
    border-bottom: none;
  }

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--spacing-sm);
  }

  &__stars {
    color: var(--color-warning);
    font-size: 14px;
  }

  &__time {
    font-size: 12px;
    color: var(--text-placeholder);
  }

  &__content {
    font-size: 14px;
    color: var(--text-regular);
    margin: 0 0 var(--spacing-sm);
    line-height: 1.6;
  }

  &__images {
    display: flex;
    gap: var(--spacing-sm);
    flex-wrap: wrap;
  }

  &__img {
    width: 80px;
    height: 80px;
    border-radius: 4px;
    cursor: pointer;
  }
}
</style>
