<script setup lang="ts">
import { ref, reactive, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProductCard from '@/components/common/ProductCard.vue'
import SkeletonLoader from '@/components/common/SkeletonLoader.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import Pagination from '@/components/common/Pagination.vue'
import { searchProducts } from '@/api/modules/product'
import { sanitizeHtml } from '@/utils/sanitize'
import type { ProductVO } from '@/api/types/product'

const route = useRoute()
const router = useRouter()

const keyword = ref('')
const products = ref<ProductVO[]>([])
const total = ref(0)
const loading = ref(false)

const query = reactive({
  pageNum: 1,
  pageSize: 20,
})

// 关键词高亮
function highlightName(name: string): string {
  if (!keyword.value) return name
  const regex = new RegExp(`(${escapeRegExp(keyword.value)})`, 'gi')
  return name.replace(regex, '<mark>$1</mark>')
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// 从 URL 恢复
function syncFromUrl() {
  const q = route.query.q
  keyword.value = (q as string) || ''
  query.pageNum = route.query.page ? Number(route.query.page) : 1
}

async function fetchResults() {
  if (!keyword.value.trim()) {
    products.value = []
    total.value = 0
    return
  }
  loading.value = true
  try {
    const res = await searchProducts({
      keyword: keyword.value.trim(),
      pageNum: query.pageNum,
      pageSize: query.pageSize,
    })
    products.value = res.records
    total.value = res.total
  } catch {
    // 拦截器统一处理
  } finally {
    loading.value = false
  }
}

function updateUrl() {
  router.replace({
    query: {
      q: keyword.value,
      page: query.pageNum > 1 ? String(query.pageNum) : undefined,
    },
  })
}

function onPageChange() {
  updateUrl()
  fetchResults()
}

function goToProduct(id: number) {
  router.push({ name: 'product-detail', params: { id } })
}

// 路由变化时重新搜索
watch(
  () => route.query.q,
  (newQ) => {
    if (newQ && typeof newQ === 'string') {
      keyword.value = newQ
      query.pageNum = 1
      fetchResults()
    }
  },
)

onMounted(() => {
  syncFromUrl()
  fetchResults()
})
</script>

<template>
  <div class="search-result-page">
    <!-- 搜索信息头 -->
    <div class="search-result-page__header">
      <h2 v-if="keyword" class="search-title">
        搜索 "<span class="search-keyword">{{ keyword }}</span>"
        <span v-if="!loading" class="search-count">，共 {{ total }} 个结果</span>
      </h2>
      <h2 v-else class="search-title">请输入搜索关键词</h2>
    </div>

    <!-- 搜索结果 -->
    <SkeletonLoader v-if="loading" type="card" :count="8" />
    <div v-else-if="products.length > 0" class="product-grid">
      <ProductCard
        v-for="product in products"
        :key="product.id"
        :product="product"
        @click="goToProduct"
      >
        <template #name="{ product: p }">
          <span v-html="sanitizeHtml(highlightName(p.name))" />
        </template>
      </ProductCard>
    </div>
    <EmptyState
      v-else-if="keyword && !loading"
      :description="`未找到与「${keyword}」相关的商品`"
      action-text="返回首页"
      @action="router.push('/')"
    />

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
.search-result-page {
  &__header {
    margin-bottom: var(--spacing-lg);
  }
}

.search-title {
  font-size: 18px;
  font-weight: 500;
  color: var(--text-primary);
  margin: 0;

  .search-keyword {
    color: var(--color-danger);
  }

  .search-count {
    font-size: 14px;
    color: var(--text-secondary);
    font-weight: 400;
  }
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-md);
}

@media (max-width: 992px) {
  .product-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
