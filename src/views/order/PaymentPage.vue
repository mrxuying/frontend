<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { pay, getPayResult } from '@/api/modules/payment'
import { formatPrice } from '@/utils/format'
import { PAY_TYPE_MAP, PAY_STATUS_MAP } from '@/utils/constants'
import type { PayResultVO } from '@/api/types/payment'

const route = useRoute()
const router = useRouter()

const orderNo = (route.params.orderNo as string) || ''
const payAmount = ref(0)
const selectedPayType = ref(1) // 1-支付宝 2-微信
const payResult = ref<PayResultVO | null>(null)
const isPaying = ref(false)
const isPolling = ref(false)
let pollTimer: ReturnType<typeof setInterval> | null = null

const statusText = computed(() => {
  if (!payResult.value) return ''
  return PAY_STATUS_MAP[payResult.value.status] || '未知'
})

const statusClass = computed(() => {
  if (!payResult.value) return ''
  if (payResult.value.status === 1) return 'payment-status--success'
  if (payResult.value.status === 2) return 'payment-status--failed'
  return 'payment-status--pending'
})

async function handlePay() {
  isPaying.value = true
  try {
    const result = await pay(orderNo, selectedPayType.value)
    payAmount.value = result.payAmount
    payResult.value = result
    // 开始轮询支付结果
    if (result.status === 0) {
      startPolling()
    }
  } catch {
    // 拦截器统一处理
  } finally {
    isPaying.value = false
  }
}

function startPolling() {
  if (isPolling.value) return
  isPolling.value = true
  pollTimer = setInterval(async () => {
    try {
      const result = await getPayResult(orderNo)
      payResult.value = result
      if (result.status !== 0) {
        stopPolling()
        if (result.status === 1) {
          ElMessage.success('支付成功')
        }
      }
    } catch {
      // 轮询失败不提示
    }
  }, 3000)
}

function stopPolling() {
  isPolling.value = false
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

function goToOrder() {
  router.push({ name: 'order-list' })
}

onMounted(() => {
  // 可以自动查询一次支付结果
})

onUnmounted(() => {
  stopPolling()
})
</script>

<template>
  <div class="payment-page">
    <h1 class="payment-page__title">订单支付</h1>

    <div class="payment-card">
      <!-- 订单信息 -->
      <div class="payment-info">
        <div class="payment-info__row">
          <span>订单编号：</span>
          <strong>{{ orderNo }}</strong>
        </div>
      </div>

      <!-- 未支付：选择支付方式 + 付款 -->
      <template v-if="!payResult || payResult.status === 0">
        <div class="payment-methods">
          <h3 class="payment-methods__title">选择支付方式</h3>
          <div class="payment-methods__list">
            <div
              :class="[
                'payment-method',
                { 'payment-method--active': selectedPayType === 1 },
              ]"
              @click="selectedPayType = 1"
            >
              <span class="payment-method__icon">💳</span>
              <span>支付宝</span>
            </div>
            <div
              :class="[
                'payment-method',
                { 'payment-method--active': selectedPayType === 2 },
              ]"
              @click="selectedPayType = 2"
            >
              <span class="payment-method__icon">💚</span>
              <span>微信支付</span>
            </div>
          </div>
        </div>

        <!-- 模拟二维码 -->
        <div v-if="isPolling" class="payment-qrcode">
          <div class="payment-qrcode__box">
            <span class="payment-qrcode__placeholder">模拟支付二维码</span>
            <p class="payment-qrcode__hint">
              请使用{{ PAY_TYPE_MAP[selectedPayType] }}扫描二维码支付
            </p>
            <p class="payment-qrcode__amount price-text price-text--large">
              {{ formatPrice(payAmount) }}
            </p>
          </div>
        </div>

        <div class="payment-actions">
          <el-button
            v-if="!isPolling"
            type="danger"
            size="large"
            :loading="isPaying"
            @click="handlePay"
          >
            确认支付
          </el-button>
          <el-button v-else type="info" size="large" disabled>
            等待支付中...
          </el-button>
        </div>
      </template>

      <!-- 支付结果 -->
      <div v-if="payResult && payResult.status !== 0" :class="['payment-result', statusClass]">
        <div class="payment-result__icon">
          <span v-if="payResult.status === 1">✅</span>
          <span v-else>❌</span>
        </div>
        <h2 class="payment-result__text">{{ statusText }}</h2>
        <p v-if="payResult.payTime" class="payment-result__time">
          支付时间：{{ payResult.payTime }}
        </p>
        <div class="payment-result__actions">
          <el-button type="primary" @click="goToOrder">查看订单</el-button>
          <el-button @click="router.push('/')">返回首页</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.payment-page {
  &__title {
    font-size: 22px;
    font-weight: 600;
    margin: 0 0 var(--spacing-lg);
  }
}

.payment-card {
  background: var(--bg-white);
  border-radius: 8px;
  padding: var(--spacing-xl);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  max-width: 600px;
  margin: 0 auto;
}

.payment-info {
  margin-bottom: var(--spacing-lg);
  padding-bottom: var(--spacing-md);
  border-bottom: 1px solid var(--border-color);

  &__row {
    font-size: 14px;
    color: var(--text-regular);
  }
}

.payment-methods {
  margin-bottom: var(--spacing-lg);

  &__title {
    font-size: 15px;
    font-weight: 500;
    margin: 0 0 var(--spacing-md);
  }

  &__list {
    display: flex;
    gap: var(--spacing-md);
  }
}

.payment-method {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
  border: 2px solid var(--border-color);
  border-radius: 8px;
  cursor: pointer;
  font-size: 15px;
  transition: all 0.2s;

  &:hover {
    border-color: var(--color-primary);
  }

  &--active {
    border-color: var(--color-primary);
    background: #ecf5ff;
  }

  &__icon {
    font-size: 20px;
  }
}

.payment-qrcode {
  text-align: center;
  margin-bottom: var(--spacing-lg);

  &__box {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    padding: var(--spacing-xl);
    border: 1px dashed var(--border-color);
    border-radius: 8px;
  }

  &__placeholder {
    width: 200px;
    height: 200px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5f5f5;
    border-radius: 4px;
    color: var(--text-secondary);
    font-size: 14px;
  }

  &__hint {
    font-size: 13px;
    color: var(--text-secondary);
    margin: var(--spacing-md) 0 var(--spacing-sm);
  }

  &__amount {
    font-size: 20px;
  }
}

.payment-actions {
  text-align: center;
}

.payment-result {
  text-align: center;
  padding: var(--spacing-xl) 0;

  &__icon {
    font-size: 48px;
    margin-bottom: var(--spacing-md);
  }

  &__text {
    font-size: 22px;
    margin: 0 0 var(--spacing-sm);
  }

  &__time {
    font-size: 13px;
    color: var(--text-secondary);
    margin: 0 0 var(--spacing-lg);
  }

  &__actions {
    display: flex;
    justify-content: center;
    gap: var(--spacing-md);
  }
}

.payment-status--success {
  .payment-result__text {
    color: var(--color-success);
  }
}

.payment-status--failed {
  .payment-result__text {
    color: var(--color-danger);
  }
}
</style>
