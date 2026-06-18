<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useCartStore } from '@/stores/cart'
import { getAddresses } from '@/api/modules/user'
import { createOrder } from '@/api/modules/order'
import { formatPrice } from '@/utils/format'
import { formatSpecInfo } from '@/utils/spec-parser'
import EmptyState from '@/components/common/EmptyState.vue'
import type { UserAddressVO } from '@/api/types/user'

const router = useRouter()
const cartStore = useCartStore()

const addresses = ref<UserAddressVO[]>([])
const selectedAddressId = ref<number | null>(null)
const remark = ref('')
const submitting = ref(false)

// 运费（固定值，后续可对接真实运费计算）
const FREIGHT_AMOUNT = 0
const DISCOUNT_AMOUNT = 0

const payAmount = computed(() => {
  return cartStore.totalAmount + FREIGHT_AMOUNT - DISCOUNT_AMOUNT
})

function selectAddress(id: number) {
  selectedAddressId.value = id
}

async function fetchAddresses() {
  try {
    addresses.value = await getAddresses()
    if (addresses.value.length > 0 && !selectedAddressId.value) {
      const defaultAddr = addresses.value.find((a) => a.isDefault === 1)
      selectedAddressId.value = defaultAddr?.id || addresses.value[0].id
    }
  } catch {
    // 拦截器统一处理
  }
}

async function handleSubmit() {
  if (!selectedAddressId.value) {
    ElMessage.warning('请选择收货地址')
    return
  }
  submitting.value = true
  try {
    const orderNo = await createOrder({
      addressId: selectedAddressId.value,
      remark: remark.value || undefined,
    })
    ElMessage.success('下单成功')
    router.push({ name: 'payment', params: { orderNo } })
  } catch {
    // 拦截器统一处理
  } finally {
    submitting.value = false
  }
}

function goToAddAddress() {
  router.push('/user/address')
}

onMounted(() => {
  cartStore.fetchCart()
  fetchAddresses()
})
</script>

<template>
  <div class="checkout-page">
    <h1 class="checkout-page__title">确认订单</h1>

    <!-- 收货地址 -->
    <section class="checkout-section">
      <h2 class="checkout-section__title">收货地址</h2>
      <div v-if="addresses.length > 0" class="address-list">
        <div
          v-for="addr in addresses"
          :key="addr.id"
          :class="[
            'address-card',
            { 'address-card--active': selectedAddressId === addr.id || (!selectedAddressId && addr.isDefault === 1) },
          ]"
          @click="selectAddress(addr.id)"
        >
          <div class="address-card__header">
            <strong>{{ addr.receiverName }}</strong>
            <span>{{ addr.receiverPhone }}</span>
            <el-tag v-if="addr.isDefault === 1" type="primary" size="small">默认</el-tag>
          </div>
          <p class="address-card__detail">
            {{ addr.province }}{{ addr.city }}{{ addr.district }} {{ addr.detailAddress }}
          </p>
        </div>
      </div>
      <div class="address-add">
        <el-button type="primary" text @click="goToAddAddress">
          <el-icon><Plus /></el-icon> 新增地址
        </el-button>
      </div>
      <EmptyState
        v-if="addresses.length === 0"
        description="暂无收货地址，请先添加"
        action-text="新增地址"
        @action="goToAddAddress"
      />
    </section>

    <!-- 商品清单 -->
    <section class="checkout-section">
      <h2 class="checkout-section__title">商品信息</h2>
      <div class="order-items">
        <div v-for="item in cartStore.selectedItems" :key="item.skuId" class="order-item">
          <el-image
            :src="item.productImage"
            fit="cover"
            class="order-item__image"
            style="width: 64px; height: 64px"
          />
          <div class="order-item__info">
            <p class="order-item__name">{{ item.productName }}</p>
            <p class="order-item__spec">{{ formatSpecInfo(item.specInfo) }}</p>
          </div>
          <div class="order-item__price price-text">{{ formatPrice(item.price) }}</div>
          <div class="order-item__quantity">×{{ item.quantity }}</div>
          <div class="order-item__subtotal price-text price-text--medium">{{ formatPrice(item.subTotal) }}</div>
        </div>
      </div>
    </section>

    <!-- 备注 -->
    <section class="checkout-section">
      <h2 class="checkout-section__title">订单备注</h2>
      <el-input
        v-model="remark"
        type="textarea"
        :rows="2"
        placeholder="选填：如有特殊要求请备注"
        maxlength="200"
        show-word-limit
      />
    </section>

    <!-- 金额汇总 -->
    <section class="checkout-section">
      <h2 class="checkout-section__title">费用明细</h2>
      <div class="price-detail">
        <div class="price-detail__row">
          <span>商品总额</span>
          <span>{{ formatPrice(cartStore.totalAmount) }}</span>
        </div>
        <div class="price-detail__row">
          <span>运费</span>
          <span>{{ FREIGHT_AMOUNT === 0 ? '免运费' : formatPrice(FREIGHT_AMOUNT) }}</span>
        </div>
        <div class="price-detail__row">
          <span>优惠</span>
          <span>-{{ formatPrice(DISCOUNT_AMOUNT) }}</span>
        </div>
        <div class="price-detail__row price-detail__row--total">
          <span>实付金额</span>
          <span class="price-text price-text--large">{{ formatPrice(payAmount) }}</span>
        </div>
      </div>
    </section>

    <!-- 提交按钮 -->
    <div class="checkout-submit">
      <el-button
        type="danger"
        size="large"
        :loading="submitting"
        :disabled="cartStore.selectedItems.length === 0"
        @click="handleSubmit"
      >
        提交订单 ({{ formatPrice(payAmount) }})
      </el-button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.checkout-page {
  &__title {
    font-size: 22px;
    font-weight: 600;
    margin: 0 0 var(--spacing-lg);
  }
}

.checkout-section {
  background: var(--bg-white);
  border-radius: 8px;
  padding: var(--spacing-lg);
  margin-bottom: var(--spacing-md);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);

  &__title {
    font-size: 16px;
    font-weight: 600;
    margin: 0 0 var(--spacing-md);
    padding-bottom: var(--spacing-sm);
    border-bottom: 1px solid var(--border-color);
  }
}

.address-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-sm);
}

.address-card {
  border: 2px solid var(--border-color);
  border-radius: 8px;
  padding: var(--spacing-md);
  cursor: pointer;
  transition: border-color 0.2s;

  &:hover {
    border-color: var(--color-primary);
  }

  &--active {
    border-color: var(--color-primary);
    background: #f0f7ff;
  }

  &__header {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    margin-bottom: var(--spacing-xs);
    font-size: 14px;
  }

  &__detail {
    font-size: 13px;
    color: var(--text-secondary);
    margin: 0;
    line-height: 1.5;
  }
}

.address-add {
  margin-top: var(--spacing-sm);
}

.order-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-sm) 0;
  border-bottom: 1px solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }

  &__image {
    border-radius: 4px;
    flex-shrink: 0;
  }

  &__info {
    flex: 1;
    min-width: 0;
  }

  &__name {
    font-size: 14px;
    color: var(--text-primary);
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__spec {
    font-size: 12px;
    color: var(--text-secondary);
    margin: 2px 0 0;
  }

  &__price,
  &__quantity,
  &__subtotal {
    flex-shrink: 0;
    font-size: 14px;
  }
}

.price-detail {
  &__row {
    display: flex;
    justify-content: space-between;
    padding: var(--spacing-xs) 0;
    font-size: 14px;
    color: var(--text-regular);

    &--total {
      border-top: 1px solid var(--border-color);
      padding-top: var(--spacing-sm);
      margin-top: var(--spacing-xs);
      font-weight: 600;
      color: var(--text-primary);
    }
  }
}

.checkout-submit {
  display: flex;
  justify-content: flex-end;
  padding: var(--spacing-md) 0;
}
</style>
