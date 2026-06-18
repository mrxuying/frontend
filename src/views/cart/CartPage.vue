<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { ElMessage } from 'element-plus'
import { useCartStore } from '@/stores/cart'
import SkeletonLoader from '@/components/common/SkeletonLoader.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { formatPrice } from '@/utils/format'
import { formatSpecInfo } from '@/utils/spec-parser'
import { showConfirm } from '@/utils/confirm'

const router = useRouter()
const cartStore = useCartStore()
const { items, totalAmount, totalQuantity, allSelected, isEmpty } = storeToRefs(cartStore)
const loading = ref(false)

async function handleSelectAll() {
  try {
    await cartStore.selectAll(!allSelected.value)
  } catch {
    // 拦截器统一处理
  }
}

async function handleQuantityChange(skuId: number, quantity: number) {
  if (quantity < 1) return
  try {
    await cartStore.updateQuantity(skuId, quantity)
  } catch {
    // 拦截器统一处理
  }
}

async function handleDelete(skuId: number) {
  const confirmed = await showConfirm('确定要删除该商品吗？', '提示')
  if (confirmed) {
    try {
      await cartStore.removeItem(skuId)
      ElMessage.success('已删除')
    } catch {
      // 拦截器统一处理
    }
  }
}

function goToCheckout() {
  if (totalQuantity.value === 0) {
    ElMessage.warning('请先选择商品')
    return
  }
  router.push('/checkout')
}

function goToProduct(productId: number) {
  router.push({ name: 'product-detail', params: { id: productId } })
}

async function fetchCart() {
  loading.value = true
  try {
    await cartStore.fetchCart()
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCart()
})
</script>

<template>
  <div class="cart-page">
    <h1 class="cart-page__title">购物车</h1>

    <!-- 加载中 -->
    <SkeletonLoader v-if="loading" type="list" :count="3" />

    <!-- 空购物车 -->
    <EmptyState
      v-else-if="isEmpty"
      description="购物车是空的，快去逛逛吧"
      action-text="去逛逛"
      @action="router.push('/products')"
    />

    <template v-else>
      <!-- 购物车表格 -->
      <div class="cart-table">
        <!-- 表头 -->
        <div class="cart-table__header">
          <div class="cart-table__col--check">
            <el-checkbox
              :model-value="allSelected"
              :indeterminate="!allSelected && items.some((i) => i.selected)"
              @change="handleSelectAll"
            />
          </div>
          <div class="cart-table__col--info">商品信息</div>
          <div class="cart-table__col--price">单价</div>
          <div class="cart-table__col--quantity">数量</div>
          <div class="cart-table__col--subtotal">小计</div>
          <div class="cart-table__col--action">操作</div>
        </div>

        <!-- 商品行 -->
        <div
          v-for="item in items"
          :key="item.skuId"
          :class="['cart-item', { 'cart-item--selected': item.selected }]"
        >
          <div class="cart-item__check">
            <el-checkbox
              :model-value="item.selected"
              disabled
            />
          </div>
          <div class="cart-item__info" @click="goToProduct(item.productId)">
            <el-image
              :src="item.productImage"
              fit="cover"
              class="cart-item__image"
              style="width: 80px; height: 80px"
            >
              <template #error>
                <div class="cart-item__img-placeholder">
                  <el-icon :size="32"><Picture /></el-icon>
                </div>
              </template>
            </el-image>
            <div class="cart-item__detail">
              <p class="cart-item__name">{{ item.productName }}</p>
              <p class="cart-item__spec">{{ formatSpecInfo(item.specInfo) }}</p>
            </div>
          </div>
          <div class="cart-item__price">
            <span class="price-text">{{ formatPrice(item.price) }}</span>
          </div>
          <div class="cart-item__quantity">
            <el-input-number
              :model-value="item.quantity"
              :min="1"
              :max="item.stock"
              size="small"
              @change="(val: number) => handleQuantityChange(item.skuId, val)"
            />
          </div>
          <div class="cart-item__subtotal">
            <span class="price-text price-text--medium">{{ formatPrice(item.subTotal) }}</span>
          </div>
          <div class="cart-item__action">
            <el-button type="danger" text @click="handleDelete(item.skuId)">删除</el-button>
          </div>
        </div>
      </div>

      <!-- 底部汇总栏 -->
      <div class="cart-summary">
        <div class="cart-summary__left">
          <el-checkbox
            :model-value="allSelected"
            :indeterminate="!allSelected && items.some((i) => i.selected)"
            @change="handleSelectAll"
          >
            全选
          </el-checkbox>
        </div>
        <div class="cart-summary__right">
          <span class="cart-summary__total">
            已选 <strong>{{ totalQuantity }}</strong> 件，合计：
          </span>
          <span class="cart-summary__amount price-text price-text--large">
            {{ formatPrice(totalAmount) }}
          </span>
          <el-button
            type="danger"
            size="large"
            :disabled="totalQuantity === 0"
            @click="goToCheckout"
          >
            去结算
          </el-button>
        </div>
      </div>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.cart-page {
  &__title {
    font-size: 22px;
    font-weight: 600;
    margin: 0 0 var(--spacing-lg);
  }
}

.cart-table {
  background: var(--bg-white);
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);

  &__header {
    display: grid;
    grid-template-columns: 60px 1fr 120px 130px 120px 80px;
    align-items: center;
    padding: var(--spacing-sm) var(--spacing-md);
    background: #f5f7fa;
    border-bottom: 1px solid var(--border-color);
    font-size: 13px;
    color: var(--text-secondary);
  }
}

.cart-item {
  display: grid;
  grid-template-columns: 60px 1fr 120px 130px 120px 80px;
  align-items: center;
  padding: var(--spacing-md);
  border-bottom: 1px solid #f0f0f0;
  transition: background 0.2s;

  &:last-child {
    border-bottom: none;
  }

  &--selected {
    background: #fdf6ec;
  }

  &__check {
    display: flex;
    justify-content: center;
  }

  &__info {
    display: flex;
    gap: var(--spacing-sm);
    cursor: pointer;
  }

  &__image {
    border-radius: 4px;
    flex-shrink: 0;
  }

  &__img-placeholder {
    width: 80px;
    height: 80px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5f5f5;
    color: var(--text-placeholder);
  }

  &__detail {
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  &__name {
    font-size: 14px;
    color: var(--text-primary);
    margin: 0 0 4px;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
  }

  &__spec {
    font-size: 12px;
    color: var(--text-secondary);
    margin: 0;
  }

  &__price,
  &__subtotal {
    text-align: center;
  }

  &__quantity {
    display: flex;
    justify-content: center;
  }

  &__action {
    text-align: center;
  }
}

.cart-summary {
  position: sticky;
  bottom: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--bg-white);
  border-top: 2px solid var(--color-primary);
  border-radius: 0 0 8px 8px;
  padding: var(--spacing-md) var(--spacing-lg);
  margin-top: var(--spacing-md);
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.06);

  &__right {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
  }

  &__total {
    font-size: 14px;
    color: var(--text-regular);
  }

  &__amount {
    font-size: 22px;
  }
}
</style>
