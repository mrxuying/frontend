<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProductCard from '@/components/common/ProductCard.vue'
import SkeletonLoader from '@/components/common/SkeletonLoader.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import Pagination from '@/components/common/Pagination.vue'
import { getCategories, getProducts } from '@/api/modules/product'
import type { CategoryVO, ProductVO, ProductQueryDTO } from '@/api/types/product'
import { SORT_OPTIONS } from '@/utils/constants'

const route = useRoute()
const router = useRouter()

// 分类数据
const categoryTree = ref<CategoryVO[]>([])
const loadingCategories = ref(false)

// 查询参数
const query = reactive({
  categoryId: undefined as number | undefined,
  sortField: '' as string,
  sortOrder: '' as string,
  pageNum: 1,
  pageSize: 20,
})

// 商品数据
const products = ref<ProductVO[]>([])
const total = ref(0)
const loading = ref(false)

// 当前排序选项索引
const activeSortIndex = ref(0)

// 面包屑
const breadcrumb = computed(() => {
  const result: { label: string; path?: string }[] = [
    { label: '首页', path: '/' },
  ]
  if (query.categoryId) {
    const cat = findCategoryById(categoryTree.value, query.categoryId)
    if (cat) {
      result.push({ label: cat.name })
    }
  }
  if (!query.categoryId) {
    result.push({ label: '全部商品' })
  }
  return result
})

// 查找分类名
function findCategoryById(cats: CategoryVO[], id: number): CategoryVO | null {
  for (const cat of cats) {
    if (cat.id === id) return cat
    if (cat.children.length > 0) {
      const found = findCategoryById(cat.children, id)
      if (found) return found
    }
  }
  return null
}

// 扁平化分类为选择列表
function flattenCategories(cats: CategoryVO[], depth = 0): (CategoryVO & { _depth: number })[] {
  const result: (CategoryVO & { _depth: number })[] = []
  for (const cat of cats) {
    result.push({ ...cat, _depth: depth })
    if (cat.children.length > 0) {
      result.push(...flattenCategories(cat.children, depth + 1))
    }
  }
  return result
}

const flatCategories = computed(() => flattenCategories(categoryTree.value))

// 从 URL 恢复查询参数
function syncFromUrl() {
  const { categoryId, sortField, sortOrder, page } = route.query
  query.categoryId = categoryId ? Number(categoryId) : undefined
  query.sortField = (sortField as string) || ''
  query.sortOrder = (sortOrder as string) || ''
  query.pageNum = page ? Number(page) : 1

  // 同步排序选项高亮
  const idx = SORT_OPTIONS.findIndex(
    (o) => o.field === query.sortField && o.order === query.sortOrder,
  )
  activeSortIndex.value = idx >= 0 ? idx : 0
}

// 更新 URL query
function updateUrl() {
  router.replace({
    query: {
      categoryId: query.categoryId || undefined,
      sortField: query.sortField || undefined,
      sortOrder: query.sortOrder || undefined,
      page: query.pageNum > 1 ? String(query.pageNum) : undefined,
    },
  })
}

// 获取数据
async function fetchProducts() {
  loading.value = true
  try {
    const params: ProductQueryDTO = {
      pageNum: query.pageNum,
      pageSize: query.pageSize,
      status: 1,
    }
    if (query.categoryId) params.categoryId = query.categoryId
    if (query.sortField) params.sortField = query.sortField
    if (query.sortOrder) params.sortOrder = query.sortOrder

    const res = await getProducts(params)
    products.value = res.records
    total.value = res.total
  } catch {
    // 拦截器统一处理
  } finally {
    loading.value = false
  }
}

async function fetchCategories() {
  loadingCategories.value = true
  try {
    categoryTree.value = await getCategories()
  } catch {
    // 拦截器统一处理
  } finally {
    loadingCategories.value = false
  }
}

// 选择分类
function selectCategory(categoryId: number | undefined) {
  query.categoryId = categoryId
  query.pageNum = 1
  updateUrl()
  fetchProducts()
}

// 排序切换
function onSortChange(index: number) {
  activeSortIndex.value = index
  const option = SORT_OPTIONS[index]
  query.sortField = option.field
  query.sortOrder = option.order
  query.pageNum = 1
  updateUrl()
  fetchProducts()
}

// 分页变化
function onPageChange() {
  updateUrl()
  fetchProducts()
}

// 跳转详情
function goToProduct(id: number) {
  router.push({ name: 'product-detail', params: { id } })
}

// 监听路由变化
watch(
  () => route.query,
  () => {
    syncFromUrl()
    fetchProducts()
  },
)

onMounted(() => {
  fetchCategories()
  syncFromUrl()
  fetchProducts()
})
</script>

<template>
  <div class="product-list-page">
    <!-- 面包屑 -->
    <div class="product-list-page__breadcrumb">
      <el-breadcrumb separator="/">
        <el-breadcrumb-item v-for="(item, index) in breadcrumb" :key="index" :to="item.path ? { path: item.path } : undefined">
          {{ item.label }}
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <div class="product-list-page__body">
      <!-- 侧边栏分类筛选 -->
      <aside class="product-list-page__sidebar">
        <div class="sidebar-categories">
          <h3 class="sidebar-categories__title">商品分类</h3>
          <ul class="sidebar-categories__list">
            <li
              :class="[
                'sidebar-categories__item',
                { 'is-active': query.categoryId === undefined },
              ]"
              @click="selectCategory(undefined)"
            >
              全部分类
            </li>
            <li
              v-for="cat in flatCategories"
              :key="cat.id"
              :class="[
                'sidebar-categories__item',
                { 'is-active': query.categoryId === cat.id },
              ]"
              :style="{ paddingLeft: `${16 + cat._depth * 16}px` }"
              @click="selectCategory(cat.id)"
            >
              {{ cat.name }}
            </li>
          </ul>
        </div>
      </aside>

      <!-- 主内容区 -->
      <div class="product-list-page__content">
        <!-- 排序栏 -->
        <div class="sort-bar">
          <span
            v-for="(option, index) in SORT_OPTIONS"
            :key="index"
            :class="['sort-bar__item', { 'is-active': activeSortIndex === index }]"
            @click="onSortChange(index)"
          >
            {{ option.label }}
            <span v-if="activeSortIndex === index && option.order === 'asc'" class="sort-arrow">&#9650;</span>
            <span v-else-if="activeSortIndex === index && option.order === 'desc'" class="sort-arrow">&#9660;</span>
          </span>
        </div>

        <!-- 商品列表 -->
        <SkeletonLoader v-if="loading" type="card" :count="8" />
        <div v-else-if="products.length > 0" class="product-grid">
          <ProductCard
            v-for="product in products"
            :key="product.id"
            :product="product"
            @click="goToProduct"
          />
        </div>
        <EmptyState v-else description="暂无商品" />

        <!-- 分页 -->
        <Pagination
          v-if="total > query.pageSize"
          :current-page="query.pageNum"
          :page-size="query.pageSize"
          :total="total"
          @update:current-page="query.pageNum = $event"
          @update:page-size="query.pageSize = $event"
          @change="onPageChange"
        />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.product-list-page {
  &__breadcrumb {
    margin-bottom: var(--spacing-md);
  }

  &__body {
    display: flex;
    gap: var(--spacing-lg);
  }

  &__sidebar {
    width: 200px;
    flex-shrink: 0;
  }

  &__content {
    flex: 1;
    min-width: 0;
  }
}

.sidebar-categories {
  background: var(--bg-white);
  border-radius: 8px;
  padding: var(--spacing-md) 0;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);

  &__title {
    font-size: 16px;
    font-weight: 600;
    padding: 0 var(--spacing-md) var(--spacing-sm);
    border-bottom: 1px solid var(--border-color);
    margin: 0 0 var(--spacing-xs);
  }

  &__list {
    padding: 0;
    margin: 0;
  }

  &__item {
    padding: 8px var(--spacing-md);
    cursor: pointer;
    font-size: 13px;
    color: var(--text-regular);
    transition: all 0.2s;

    &:hover {
      color: var(--color-primary);
      background: #f0f7ff;
    }

    &.is-active {
      color: var(--color-primary);
      background: #ecf5ff;
      font-weight: 500;
    }
  }
}

.sort-bar {
  display: flex;
  gap: var(--spacing-md);
  background: var(--bg-white);
  border-radius: 8px;
  padding: var(--spacing-sm) var(--spacing-md);
  margin-bottom: var(--spacing-md);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);

  &__item {
    cursor: pointer;
    font-size: 13px;
    color: var(--text-regular);
    padding: 4px 8px;
    border-radius: 4px;
    transition: all 0.2s;
    user-select: none;

    &:hover {
      color: var(--color-primary);
    }

    &.is-active {
      color: var(--color-primary);
      font-weight: 500;
      background: #ecf5ff;
    }
  }
}

.sort-arrow {
  font-size: 10px;
  margin-left: 2px;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-md);
}

@media (max-width: 992px) {
  .product-list-page {
    &__body {
      flex-direction: column;
    }

    &__sidebar {
      width: 100%;
    }
  }

  .product-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
