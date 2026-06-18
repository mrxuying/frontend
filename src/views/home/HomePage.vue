<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import ImageCarousel from '@/components/common/ImageCarousel.vue'
import ProductCard from '@/components/common/ProductCard.vue'
import SkeletonLoader from '@/components/common/SkeletonLoader.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { getCategories, getProducts } from '@/api/modules/product'
import { sanitizeHtml } from '@/utils/sanitize'
import type { CategoryVO, ProductVO } from '@/api/types/product'

import banner1 from '@/assets/images/banner1.png'
import banner2 from '@/assets/images/banner2.png'
import banner3 from '@/assets/images/banner3.png'

const router = useRouter()

// 轮播图（使用占位图）
const banners = ref([banner1, banner2, banner3])

// 分类数据
const categories = ref<CategoryVO[]>([])
const loadingCategories = ref(false)

// 热门推荐 & 新品上市
const hotProducts = ref<ProductVO[]>([])
const newProducts = ref<ProductVO[]>([])
const loadingProducts = ref(false)

async function fetchData() {
  loadingCategories.value = true
  loadingProducts.value = true
  try {
    const [cats, hot, news] = await Promise.all([
      getCategories(),
      getProducts({ pageNum: 1, pageSize: 8, sortField: 'sales', sortOrder: 'desc', status: 1 }),
      getProducts({ pageNum: 1, pageSize: 8, sortField: 'time', sortOrder: 'desc', status: 1 }),
    ])
    categories.value = cats
    hotProducts.value = hot.records
    newProducts.value = news.records
  } catch {
    // 错误由拦截器统一处理
  } finally {
    loadingCategories.value = false
    loadingProducts.value = false
  }
}

function goToCategory(categoryId: number) {
  router.push({ name: 'product-list', query: { categoryId: String(categoryId) } })
}

function goToProduct(id: number) {
  router.push({ name: 'product-detail', params: { id } })
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="home-page">
    <!-- 轮播图 -->
    <section class="home-page__banner">
      <ImageCarousel :images="banners" height="360px" />
    </section>

    <!-- 分类导航 -->
    <section class="home-page__categories">
      <div class="section-header">
        <h2 class="section-header__title">商品分类</h2>
      </div>
      <SkeletonLoader v-if="loadingCategories" type="card" :count="6" />
      <EmptyState v-else-if="!categories.length" description="暂无商品分类" />
      <div v-else class="category-grid">
        <div
          v-for="cat in categories"
          :key="cat.id"
          class="category-grid__item"
          @click="goToCategory(cat.id)"
        >
          <div class="category-grid__icon">
            <span v-if="cat.icon" v-html="sanitizeHtml(cat.icon)" />
            <el-icon v-else :size="32"><Grid /></el-icon>
          </div>
          <span class="category-grid__name">{{ cat.name }}</span>
        </div>
      </div>
    </section>

    <!-- 热门推荐 -->
    <section class="home-page__section">
      <div class="section-header">
        <h2 class="section-header__title">热门推荐</h2>
        <el-button text type="primary" @click="router.push({ name: 'product-list', query: { sort: 'sales' } })">
          查看更多 <el-icon><ArrowRight /></el-icon>
        </el-button>
      </div>
      <SkeletonLoader v-if="loadingProducts" type="card" :count="8" />
      <EmptyState v-else-if="!hotProducts.length" description="暂无热门商品" />
      <div v-else class="product-grid">
        <ProductCard
          v-for="product in hotProducts"
          :key="product.id"
          :product="product"
          @click="goToProduct"
        />
      </div>
    </section>

    <!-- 新品上市 -->
    <section class="home-page__section">
      <div class="section-header">
        <h2 class="section-header__title">新品上市</h2>
        <el-button text type="primary" @click="router.push({ name: 'product-list', query: { sort: 'time' } })">
          查看更多 <el-icon><ArrowRight /></el-icon>
        </el-button>
      </div>
      <SkeletonLoader v-if="loadingProducts" type="card" :count="8" />
      <EmptyState v-else-if="!newProducts.length" description="暂无新品" />
      <div v-else class="product-grid">
        <ProductCard
          v-for="product in newProducts"
          :key="product.id"
          :product="product"
          @click="goToProduct"
        />
      </div>
    </section>
  </div>
</template>

<style lang="scss" scoped>
.home-page {
  &__banner {
    margin-bottom: var(--spacing-xl);
    border-radius: 8px;
    overflow: hidden;
  }

  &__categories {
    margin-bottom: var(--spacing-xl);
  }

  &__section {
    margin-bottom: var(--spacing-xl);
  }
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--spacing-md);
  padding-bottom: var(--spacing-sm);
  border-bottom: 2px solid var(--color-primary);

  &__title {
    font-size: 20px;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0;
    position: relative;
  }
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: var(--spacing-md);

  &__item {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: var(--spacing-lg) var(--spacing-sm);
    background: var(--bg-white);
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      color: var(--color-primary);
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
      transform: translateY(-2px);
    }
  }

  &__icon {
    width: 48px;
    height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: var(--spacing-sm);
    color: var(--color-primary);
    background: #ecf5ff;
    border-radius: 12px;
  }

  &__name {
    font-size: 13px;
    color: var(--text-regular);
  }
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-md);
}

@media (max-width: 992px) {
  .category-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  .product-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
