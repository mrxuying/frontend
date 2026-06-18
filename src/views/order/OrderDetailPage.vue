<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getOrderDetail, cancelOrder, confirmReceive } from '@/api/modules/order'
import { formatPrice, formatDate } from '@/utils/format'
import { formatSpecInfo } from '@/utils/spec-parser'
import { ORDER_STATUS, PAY_TYPE_MAP, ORDER_TIMEOUT_MS } from '@/utils/constants'
import { useCountdown } from '@/composables/useCountdown'
import { showConfirm } from '@/utils/confirm'
import SkeletonLoader from '@/components/common/SkeletonLoader.vue'
import type { OrderDetailVO } from '@/api/types/order'

const route = useRoute()
const router = useRouter()

const order = ref<OrderDetailVO | null>(null)
const loading = ref(false)

// 订单超时倒计时（待付款状态）
const countdown = useCountdown(0)

async function fetchOrder() {
  const id = Number(route.params.id)
  if (!id) return
  loading.value = true
  try {
    order.value = await getOrderDetail(id)
    // 如果待付款，启动倒计时
    if (order.value.status === ORDER_STATUS.PENDING_PAYMENT) {
      const createTime = new Date(order.value.createTime).getTime()
      const elapsed = Date.now() - createTime
      const remaining = Math.max(0, Math.floor((ORDER_TIMEOUT_MS - elapsed) / 1000))
      countdown.reset(remaining)
      countdown.start()
    }
  } catch {
    // 拦截器统一处理
  } finally {
    loading.value = false
  }
}

async function handleCancel() {
  const confirmed = await showConfirm('确定要取消该订单吗？', '提示')
  if (confirmed && order.value) {
    try {
      await cancelOrder(order.value.id)
      ElMessage.success('订单已取消')
      fetchOrder()
    } catch {
      // 拦截器统一处理
    }
  }
}

async function handleConfirmReceive() {
  const confirmed = await showConfirm('确定已收到商品吗？', '提示')
  if (confirmed && order.value) {
    try {
      await confirmReceive(order.value.id)
      ElMessage.success('已确认收货')
      fetchOrder()
    } catch {
      // 拦截器统一处理
    }
  }
}

function goToPay() {
  if (order.value) {
    router.push({ name: 'payment', params: { orderNo: order.value.orderNo } })
  }
}

// 订单状态步骤
const statusSteps = [
  { status: ORDER_STATUS.PENDING_PAYMENT, label: '待付款', icon: 'Wallet' },
  { status: ORDER_STATUS.PENDING_DELIVERY, label: '待发货', icon: 'Box' },
  { status: ORDER_STATUS.PENDING_RECEIPT, label: '待收货', icon: 'Van' },
  { status: ORDER_STATUS.COMPLETED, label: '已完成', icon: 'CircleCheck' },
]

function isStepActive(stepStatus: number): boolean {
  if (!order.value) return false
  // 已取消的订单不显示进度
  if (order.value.status === ORDER_STATUS.CANCELLED) return false
  return order.value.status >= stepStatus
}

function isStepCurrent(stepStatus: number): boolean {
  return order.value?.status === stepStatus
}

onMounted(() => {
  fetchOrder()
})

onUnmounted(() => {
  countdown.stop()
})
</script>

<template>
  <div class="order-detail-page">
    <h1 class="order-detail-page__title">订单详情</h1>

    <SkeletonLoader v-if="loading" type="detail" />

    <template v-else-if="order">
      <!-- 状态进度条 -->
      <div v-if="order.status !== ORDER_STATUS.CANCELLED" class="status-steps">
        <div
          v-for="step in statusSteps"
          :key="step.status"
          :class="[
            'status-step',
            { 'is-active': isStepActive(step.status) },
            { 'is-current': isStepCurrent(step.status) },
          ]"
        >
          <div class="status-step__dot">
            <el-icon v-if="isStepActive(step.status)" :size="16"><Check /></el-icon>
            <span v-else>{{ step.status }}</span>
          </div>
          <span class="status-step__label">{{ step.label }}</span>
        </div>
      </div>

      <!-- 已取消状态提示 -->
      <div v-else class="cancelled-banner">
        <el-icon :size="20"><WarningFilled /></el-icon>
        该订单已取消
      </div>

      <!-- 倒计时（待付款） -->
      <div
        v-if="order.status === ORDER_STATUS.PENDING_PAYMENT && !countdown.isExpired.value"
        class="countdown-bar"
      >
        <el-icon><Clock /></el-icon>
        <span>请在 <strong>{{ countdown.formatted.value }}</strong> 内完成支付，超时订单将自动取消</span>
      </div>
      <div
        v-if="order.status === ORDER_STATUS.PENDING_PAYMENT && countdown.isExpired.value"
        class="countdown-bar countdown-bar--expired"
      >
        <span>订单已超时，请重新下单</span>
      </div>

      <!-- 订单信息 -->
      <section class="detail-section">
        <h3 class="detail-section__title">订单信息</h3>
        <div class="detail-info">
          <div class="detail-info__row">
            <span class="detail-info__label">订单编号</span>
            <span>{{ order.orderNo }}</span>
          </div>
          <div class="detail-info__row">
            <span class="detail-info__label">创建时间</span>
            <span>{{ formatDate(order.createTime) }}</span>
          </div>
          <div class="detail-info__row">
            <span class="detail-info__label">订单状态</span>
            <el-tag :type="order.status === ORDER_STATUS.COMPLETED ? 'success' : order.status === ORDER_STATUS.CANCELLED ? 'info' : 'primary'">
              {{ order.statusDesc }}
            </el-tag>
          </div>
          <div v-if="order.remark" class="detail-info__row">
            <span class="detail-info__label">订单备注</span>
            <span>{{ order.remark }}</span>
          </div>
        </div>
      </section>

      <!-- 收货地址 -->
      <section class="detail-section">
        <h3 class="detail-section__title">收货信息</h3>
        <div class="detail-info">
          <div class="detail-info__row">
            <span class="detail-info__label">收货人</span>
            <span>{{ order.receiverName }} {{ order.receiverPhone }}</span>
          </div>
          <div class="detail-info__row">
            <span class="detail-info__label">收货地址</span>
            <span>{{ order.receiverAddress }}</span>
          </div>
          <div v-if="order.deliveryCompany" class="detail-info__row">
            <span class="detail-info__label">快递公司</span>
            <span>{{ order.deliveryCompany }}</span>
          </div>
          <div v-if="order.deliveryNo" class="detail-info__row">
            <span class="detail-info__label">快递单号</span>
            <span>{{ order.deliveryNo }}</span>
          </div>
          <div v-if="order.deliveryTime" class="detail-info__row">
            <span class="detail-info__label">发货时间</span>
            <span>{{ formatDate(order.deliveryTime) }}</span>
          </div>
        </div>
      </section>

      <!-- 商品信息 -->
      <section class="detail-section">
        <h3 class="detail-section__title">商品信息</h3>
        <div class="order-items">
          <div v-for="item in order.items" :key="item.skuId" class="order-item">
            <el-image
              :src="item.productImage"
              fit="cover"
              class="order-item__image"
              style="width: 60px; height: 60px"
            />
            <div class="order-item__info">
              <p class="order-item__name">{{ item.productName }}</p>
              <p class="order-item__spec">{{ formatSpecInfo(item.specInfo) }}</p>
            </div>
            <div class="order-item__price">{{ formatPrice(item.price) }}</div>
            <div class="order-item__quantity">×{{ item.quantity }}</div>
            <div class="order-item__total">{{ formatPrice(item.totalAmount) }}</div>
          </div>
        </div>
      </section>

      <!-- 费用明细 -->
      <section class="detail-section">
        <h3 class="detail-section__title">费用明细</h3>
        <div class="price-detail">
          <div class="price-detail__row">
            <span>商品总额</span>
            <span>{{ formatPrice(order.totalAmount) }}</span>
          </div>
          <div class="price-detail__row">
            <span>优惠金额</span>
            <span>-{{ formatPrice(order.discountAmount) }}</span>
          </div>
          <div class="price-detail__row">
            <span>运费</span>
            <span>{{ order.freightAmount === 0 ? '免运费' : formatPrice(order.freightAmount) }}</span>
          </div>
          <div class="price-detail__row price-detail__row--total">
            <span>实付金额</span>
            <span class="price-text price-text--large">{{ formatPrice(order.payAmount) }}</span>
          </div>
        </div>
        <div v-if="order.payType" class="detail-info__row" style="margin-top: 8px">
          <span class="detail-info__label">支付方式</span>
          <span>{{ PAY_TYPE_MAP[order.payType] || '未知' }}</span>
        </div>
        <div v-if="order.paymentTime" class="detail-info__row">
          <span class="detail-info__label">支付时间</span>
          <span>{{ formatDate(order.paymentTime) }}</span>
        </div>
      </section>

      <!-- 操作按钮 -->
      <div class="action-bar">
        <template v-if="order.status === ORDER_STATUS.PENDING_PAYMENT">
          <el-button type="danger" size="large" @click="goToPay">去支付</el-button>
          <el-button size="large" @click="handleCancel">取消订单</el-button>
        </template>
        <template v-else-if="order.status === ORDER_STATUS.PENDING_RECEIPT">
          <el-button type="primary" size="large" @click="handleConfirmReceive">确认收货</el-button>
        </template>
        <el-button size="large" @click="router.push({ name: 'order-list' })">返回订单列表</el-button>
      </div>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.order-detail-page {
  &__title {
    font-size: 22px;
    font-weight: 600;
    margin: 0 0 var(--spacing-lg);
  }
}

.status-steps {
  display: flex;
  justify-content: space-between;
  background: var(--bg-white);
  border-radius: 8px;
  padding: var(--spacing-xl) var(--spacing-lg);
  margin-bottom: var(--spacing-md);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.status-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    top: 16px;
    left: calc(50% + 24px);
    right: calc(-50% + 24px);
    height: 2px;
    background: var(--border-color);
  }

  &:last-child::after {
    display: none;
  }

  &.is-active::after {
    background: var(--color-primary);
  }

  &__dot {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f0f0f0;
    color: var(--text-secondary);
    font-size: 12px;
    margin-bottom: var(--spacing-sm);
    position: relative;
    z-index: 1;
    border: 2px solid var(--border-color);
  }

  &.is-active &__dot {
    background: #ecf5ff;
    color: var(--color-primary);
    border-color: var(--color-primary);
  }

  &.is-current &__dot {
    background: var(--color-primary);
    color: #fff;
    border-color: var(--color-primary);
  }

  &__label {
    font-size: 12px;
    color: var(--text-secondary);
  }

  &.is-active &__label {
    color: var(--color-primary);
  }

  &.is-current &__label {
    color: var(--color-primary);
    font-weight: 500;
  }
}

.cancelled-banner {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
  background: #fef0f0;
  color: var(--color-danger);
  border-radius: 8px;
  margin-bottom: var(--spacing-md);
  font-size: 14px;
}

.countdown-bar {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  background: #fdf6ec;
  color: var(--color-warning);
  border-radius: 8px;
  margin-bottom: var(--spacing-md);
  font-size: 13px;

  strong {
    color: var(--color-danger);
    font-size: 15px;
  }

  &--expired {
    background: #fef0f0;
    color: var(--color-danger);
  }
}

.detail-section {
  background: var(--bg-white);
  border-radius: 8px;
  padding: var(--spacing-lg);
  margin-bottom: var(--spacing-md);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);

  &__title {
    font-size: 15px;
    font-weight: 600;
    margin: 0 0 var(--spacing-md);
    padding-bottom: var(--spacing-sm);
    border-bottom: 1px solid var(--border-color);
  }
}

.detail-info {
  &__row {
    display: flex;
    gap: var(--spacing-md);
    padding: 6px 0;
    font-size: 13px;
    color: var(--text-regular);
  }

  &__label {
    color: var(--text-secondary);
    min-width: 80px;
    flex-shrink: 0;
  }
}

.order-items {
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
    &__total {
      font-size: 13px;
      flex-shrink: 0;
    }
  }
}

.price-detail {
  &__row {
    display: flex;
    justify-content: space-between;
    padding: var(--spacing-xs) 0;
    font-size: 13px;
    color: var(--text-regular);

    &--total {
      border-top: 1px solid var(--border-color);
      padding-top: var(--spacing-sm);
      margin-top: var(--spacing-xs);
      font-weight: 600;
    }
  }
}

.action-bar {
  display: flex;
  justify-content: center;
  gap: var(--spacing-md);
  padding: var(--spacing-lg) 0;
}
</style>
