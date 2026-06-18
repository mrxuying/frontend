<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getOrders, cancelOrder, confirmReceive } from '@/api/modules/order'
import { formatPrice, formatDate } from '@/utils/format'
import { ORDER_TABS, ORDER_STATUS } from '@/utils/constants'
import { showConfirm } from '@/utils/confirm'
import EmptyState from '@/components/common/EmptyState.vue'
import SkeletonLoader from '@/components/common/SkeletonLoader.vue'
import Pagination from '@/components/common/Pagination.vue'
import type { OrderVO } from '@/api/types/order'

const router = useRouter()

const activeTab = ref<number | undefined>(undefined)
const orders = ref<OrderVO[]>([])
const total = ref(0)
const loading = ref(false)

const query = reactive({
  pageNum: 1,
  pageSize: 10,
})

async function fetchOrders() {
  loading.value = true
  try {
    const res = await getOrders({
      pageNum: query.pageNum,
      pageSize: query.pageSize,
      status: activeTab.value,
    })
    orders.value = res.records
    total.value = res.total
  } catch {
    // 拦截器统一处理
  } finally {
    loading.value = false
  }
}

function onTabChange(tab: number | undefined) {
  activeTab.value = tab
  query.pageNum = 1
  fetchOrders()
}

function onPageChange() {
  fetchOrders()
}

function goToDetail(id: number) {
  router.push({ name: 'order-detail', params: { id } })
}

function goToPay(orderNo: string) {
  router.push({ name: 'payment', params: { orderNo } })
}

async function handleCancel(id: number) {
  const confirmed = await showConfirm('确定要取消该订单吗？', '提示')
  if (confirmed) {
    try {
      await cancelOrder(id)
      ElMessage.success('订单已取消')
      fetchOrders()
    } catch {
      // 拦截器统一处理
    }
  }
}

async function handleConfirmReceive(id: number) {
  const confirmed = await showConfirm('确定已收到商品吗？', '提示')
  if (confirmed) {
    try {
      await confirmReceive(id)
      ElMessage.success('已确认收货')
      fetchOrders()
    } catch {
      // 拦截器统一处理
    }
  }
}

onMounted(() => {
  fetchOrders()
})
</script>

<template>
  <div class="order-list-page">
    <h1 class="order-list-page__title">我的订单</h1>

    <!-- 状态 Tab -->
    <div class="order-tabs">
      <span
        v-for="tab in ORDER_TABS"
        :key="String(tab.value)"
        :class="[
          'order-tabs__item',
          { 'is-active': activeTab === tab.value },
        ]"
        @click="onTabChange(tab.value)"
      >
        {{ tab.label }}
      </span>
    </div>

    <!-- 订单列表 -->
    <SkeletonLoader v-if="loading" type="list" :count="5" />

    <div v-else-if="orders.length > 0" class="order-list">
      <div v-for="order in orders" :key="order.id" class="order-card">
        <div class="order-card__header">
          <span class="order-card__no">订单号：{{ order.orderNo }}</span>
          <span class="order-card__status">{{ order.statusDesc }}</span>
        </div>

        <div class="order-card__body" @click="goToDetail(order.id)">
          <div class="order-card__info">
            <span class="order-card__time">{{ formatDate(order.createTime) }}</span>
            <span class="order-card__pay-type">支付方式：{{ order.payType === 1 ? '支付宝' : order.payType === 2 ? '微信支付' : '未支付' }}</span>
          </div>
          <span class="order-card__amount price-text price-text--large">
            {{ formatPrice(order.payAmount) }}
          </span>
        </div>

        <div class="order-card__actions">
          <!-- 待付款 -->
          <template v-if="order.status === ORDER_STATUS.PENDING_PAYMENT">
            <el-button size="small" @click="goToPay(order.orderNo)">去支付</el-button>
            <el-button size="small" @click="handleCancel(order.id)">取消订单</el-button>
          </template>
          <!-- 待收货 -->
          <template v-else-if="order.status === ORDER_STATUS.PENDING_RECEIPT">
            <el-button size="small" type="primary" @click="handleConfirmReceive(order.id)">
              确认收货
            </el-button>
          </template>
          <!-- 已完成 -->
          <template v-else-if="order.status === ORDER_STATUS.COMPLETED">
            <el-button size="small" @click="goToDetail(order.id)">查看详情</el-button>
          </template>
          <!-- 待发货 / 已取消 -->
          <template v-else>
            <el-button size="small" @click="goToDetail(order.id)">查看详情</el-button>
          </template>
        </div>
      </div>
    </div>

    <EmptyState v-else description="暂无订单" action-text="去逛逛" @action="router.push('/products')" />

    <!-- 分页 -->
    <Pagination
      v-if="total > query.pageSize"
      :current-page="query.pageNum"
      :page-size="query.pageSize"
      :total="total"
      @update:current-page="query.pageNum = $event"
      @change="onPageChange"
    />
  </div>
</template>

<style lang="scss" scoped>
.order-list-page {
  &__title {
    font-size: 22px;
    font-weight: 600;
    margin: 0 0 var(--spacing-lg);
  }
}

.order-tabs {
  display: flex;
  gap: 0;
  background: var(--bg-white);
  border-radius: 8px 8px 0 0;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);

  &__item {
    padding: var(--spacing-sm) var(--spacing-lg);
    font-size: 14px;
    color: var(--text-regular);
    cursor: pointer;
    border-bottom: 2px solid transparent;
    transition: all 0.2s;
    user-select: none;

    &:hover {
      color: var(--color-primary);
    }

    &.is-active {
      color: var(--color-primary);
      border-bottom-color: var(--color-primary);
      font-weight: 500;
    }
  }
}

.order-list {
  margin-top: -1px;
}

.order-card {
  background: var(--bg-white);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  margin-bottom: var(--spacing-md);
  border-radius: 0 0 8px 8px;

  &:first-child {
    border-radius: 0 0 8px 8px;
  }

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--spacing-sm) var(--spacing-md);
    background: #f5f7fa;
    border-bottom: 1px solid var(--border-color);
  }

  &__no {
    font-size: 13px;
    color: var(--text-secondary);
  }

  &__status {
    font-size: 13px;
    color: var(--color-primary);
    font-weight: 500;
  }

  &__body {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--spacing-md);
    cursor: pointer;
    transition: background 0.2s;

    &:hover {
      background: #fafafa;
    }
  }

  &__info {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__time {
    font-size: 13px;
    color: var(--text-secondary);
  }

  &__pay-type {
    font-size: 12px;
    color: var(--text-placeholder);
  }

  &__actions {
    display: flex;
    justify-content: flex-end;
    gap: var(--spacing-sm);
    padding: var(--spacing-sm) var(--spacing-md);
    border-top: 1px solid #f0f0f0;
  }
}
</style>
