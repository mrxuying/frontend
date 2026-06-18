# Shop-Online 用户端 — 前端开发规范

## 目录

1. [项目结构规范](#1-项目结构规范)
2. [Vue 组件开发规范](#2-vue-组件开发规范)
3. [TypeScript 规范](#3-typescript-规范)
4. [API 层规范](#4-api-层规范)
5. [状态管理规范](#5-状态管理规范)
6. [路由规范](#6-路由规范)
7. [样式规范](#7-样式规范)
8. [命名规范](#8-命名规范)
9. [Git 工作流规范](#9-git-工作流规范)
10. [代码审查清单](#10-代码审查清单)

---

## 1. 项目结构规范

### 1.1 目录约束

严格遵循 [plan.md](./plan.md) 第 3.2 节定义的目录结构，关键约束：

```
src/
├── api/
│   ├── index.ts          # Axios 实例，唯一出口
│   ├── modules/           # 按业务模块拆分 API 函数，一个模块一个文件
│   └── types/             # API 请求参数与响应类型，与 modules 一一对应
├── components/
│   ├── common/            # 跨页面复用的通用组件
│   └── layout/            # 全局布局组件
├── composables/            # 组合式函数，文件名 useXxx.ts
├── router/                 # 路由配置
├── stores/                 # Pinia Store，一个 Store 一个文件
├── utils/                  # 纯工具函数，无副作用
├── views/                  # 页面视图，按业务模块分目录
└── types/                  # 全局共享类型
```

### 1.2 文件命名

| 类型 | 命名规则 | 示例 |
|------|---------|------|
| Vue 组件 | PascalCase | `ProductCard.vue`, `AppHeader.vue` |
| 页面组件 | PascalCase + Page 后缀 | `HomePage.vue`, `OrderListPage.vue` |
| 布局组件 | PascalCase + Layout 后缀 | `DefaultLayout.vue` |
| TypeScript 文件 | kebab-case | `use-auth.ts`, `product.ts` |
| 类型文件 | 按模块命名 | `user.ts`, `product.ts` |
| Store 文件 | 按模块命名 | `user.ts`, `cart.ts` |
| 样式文件 | 与组件同名或 kebab-case | `global.scss`, `variables.scss` |

### 1.3 import 顺序

```typescript
// 1. Vue 核心
import { ref, computed, onMounted } from 'vue'

// 2. Vue 生态（Router, Pinia）
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

// 3. UI 组件库
import { ElMessage, ElForm } from 'element-plus'

// 4. 第三方工具库
import { cloneDeep } from 'lodash-es'

// 5. 项目内模块（@ 别名）
import { getProducts } from '@/api/modules/product'
import { formatPrice } from '@/utils/format'

// 6. 项目内组件
import ProductCard from '@/components/common/ProductCard.vue'

// 7. 项目内类型
import type { Product, ProductQuery } from '@/api/types/product'

// 8. 当前目录相对导入
import SubComponent from './SubComponent.vue'
```

---

## 2. Vue 组件开发规范

### 2.1 使用 Composition API（`<script setup>`）

所有新组件必须使用 `<script setup lang="ts">` 语法：

```vue
<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { Product } from '@/api/types/product'

// Props 定义
const props = defineProps<{
  product: Product
  size?: 'small' | 'medium' | 'large'
}>()

// Emits 定义
const emit = defineEmits<{
  click: [id: number]
  delete: [id: number]
}>()

// 响应式数据
const isExpanded = ref(false)

// 计算属性
const displayPrice = computed(() => formatPrice(props.product.price))

// 方法
function handleClick() {
  emit('click', props.product.id)
}

// 生命周期
onMounted(() => {
  fetchData()
})
</script>
```

### 2.2 Template 规范

- **v-for 必须绑定 key**：使用唯一 ID，禁止用 index
- **v-if 和 v-for 禁止同时使用**：先用 computed 过滤
- **避免复杂表达式**：复杂逻辑抽取为 computed 或 method
- **属性换行**：超过 3 个属性时，每个属性一行

```vue
<template>
  <div class="product-list">
    <ProductCard
      v-for="product in filteredProducts"
      :key="product.id"
      :product="product"
      :size="cardSize"
      @click="handleProductClick"
      @delete="handleProductDelete"
    />
    <EmptyState
      v-if="!filteredProducts.length"
      description="暂无商品"
    />
  </div>
</template>
```

### 2.3 Props 规范

- 必须使用 TypeScript 类型声明
- 必填 props 不加 `?`，可选 props 加 `?`
- 复杂类型使用 `PropType` 辅助
- 默认值在 `withDefaults` 中定义

```typescript
const props = withDefaults(defineProps<{
  products: Product[]
  loading?: boolean
  pageSize?: number
}>(), {
  loading: false,
  pageSize: 20
})
```

### 2.4 Emits 规范

- 使用 TypeScript 函数签名声明
- 事件名使用 kebab-case（Template 中）或 camelCase（Script 中一致）

```typescript
const emit = defineEmits<{
  'update:page': [page: number]
  'select': [id: number, selected: boolean]
}>()
```

### 2.5 组件拆分原则

| 原则 | 标准 |
|------|------|
| 单一职责 | 一个组件只负责一件事 |
| 规模控制 | 组件代码不超过 300 行（不含样式），超过则拆分 |
| 复用优先 | 出现 2 次以上的相似 UI 片段 → 抽取为通用组件 |
| 业务分离 | 通用组件不放业务逻辑，业务逻辑由父组件/Composable 处理 |

### 2.6 Composable 规范

- 文件名：`useXxx.ts`，放在 `src/composables/`
- 返回对象的 ref/computed/method
- 副作用（如 watch、onMounted）在 composable 内部处理

```typescript
// composables/usePagination.ts
import { ref, computed } from 'vue'

export function usePagination(initialPageSize = 20) {
  const currentPage = ref(1)
  const pageSize = ref(initialPageSize)
  const total = ref(0)

  const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

  function goToPage(page: number) {
    if (page >= 1 && page <= totalPages.value) {
      currentPage.value = page
    }
  }

  function reset() {
    currentPage.value = 1
    total.value = 0
  }

  return { currentPage, pageSize, total, totalPages, goToPage, reset }
}
```

---

## 3. TypeScript 规范

### 3.1 严格模式

`tsconfig.json` 必须启用：

```json
{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

### 3.2 类型定义

- **优先使用 interface** 定义对象类型
- **type 用于联合类型、交叉类型、工具类型**
- **避免 any**：不确定类型时使用 `unknown` + 类型守卫
- **使用 as 断言时必须在注释中说明原因**

```typescript
// ✅ 推荐
interface ProductQuery {
  categoryId?: number
  keyword?: string
  sortBy?: 'price' | 'sales' | 'createTime'
  sortOrder?: 'asc' | 'desc'
  page: number
  pageSize: number
}

type ProductStatus = 0 | 1 // 0-下架 1-上架
type SortDirection = 'asc' | 'desc'

// ❌ 禁止
const data: any = response.data  // 应使用正确的类型
```

### 3.3 类型导入/导出

```typescript
// 优先使用 type 导入（有助于 tree-shaking）
import type { Product, ProductQuery } from '@/api/types/product'

// 导出类型使用 export type（仅类型）或 export（值+类型）
export type { Product, ProductQuery }
export { getProducts, getProductDetail }
```

### 3.4 泛型使用

```typescript
// API 响应统一包装
interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

// 分页响应
interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}
```

### 3.5 禁止事项

| 禁止 | 原因 |
|------|------|
| `any` 类型 | 失去类型检查 |
| `as any` / `as unknown as T` 双重断言 | 破坏类型安全 |
| `@ts-ignore` | 应修复类型错误而非忽略 |
| `// @ts-nocheck` | 整个文件失去类型检查 |
| `!` 非空断言（除明确不可能为 null 的场景） | 隐藏潜在 null/undefined 问题 |

---

## 4. API 层规范

### 4.1 Axios 实例（唯一出口）

所有 HTTP 请求必须通过 `src/api/index.ts` 导出的 Axios 实例：

```typescript
// api/modules/product.ts
import { http } from '@/api'  // 导入预配置的 Axios 实例
import type { Product, ProductQuery, PageResult } from '@/api/types/product'

export function getProducts(params: ProductQuery): Promise<PageResult<Product>> {
  return http.get('/api/products', { params })
}
```

### 4.2 API 函数命名

| 操作 | 命名前缀 | 示例 |
|------|---------|------|
| 查询列表 | get + 复数名词 | `getProducts()`, `getOrders()` |
| 查询详情 | get + 单数名词 + Detail | `getProductDetail()` |
| 创建 | create + 名词 | `createOrder()` |
| 更新 | update + 名词 | `updateAddress()` |
| 删除 | delete + 名词 | `deleteCartItem()` |
| 搜索 | search + 名词 | `searchProducts()` |

### 4.3 请求/响应类型

每个 API 模块在 `api/types/` 下有对应的类型文件：

```typescript
// api/types/product.ts

// 查询参数
export interface ProductQuery {
  categoryId?: number
  keyword?: string
  sortBy?: 'price' | 'sales' | 'createTime'
  sortOrder?: 'asc' | 'desc'
  page: number
  pageSize: number
}

// 响应实体
export interface Product {
  id: number
  categoryId: number
  name: string
  subtitle: string
  mainImage: string
  price: number
  sales: number
  status: 0 | 1
  skus: ProductSku[]
  images: ProductImage[]
}

export interface ProductSku {
  id: number
  skuCode: string
  specInfo: Record<string, string>
  price: number
  stock: number
  image: string
}
```

### 4.4 错误处理

- **不在 API 函数层处理错误**：错误由 Axios 响应拦截器统一处理
- **页面层可按需处理特定错误**：

```typescript
try {
  await createOrder(data)
  ElMessage.success('下单成功')
} catch (error) {
  // 拦截器已处理通用错误（401/403/500）
  // 此处仅处理业务特定错误
  if (error.code === 'STOCK_INSUFFICIENT') {
    ElMessage.warning('库存不足，请调整数量')
  }
}
```

### 4.5 Token 管理

```typescript
// Axios 请求拦截器中：
http.interceptors.request.use(config => {
  const token = useUserStore().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Axios 响应拦截器中：
http.interceptors.response.use(
  response => response.data.data,  // 解包 Result<T> → data
  async error => {
    if (error.response?.status === 401 && !error.config._retry) {
      error.config._retry = true
      const newToken = await refreshAccessToken()
      if (newToken) {
        error.config.headers.Authorization = `Bearer ${newToken}`
        return http(error.config)  // 重试原请求
      }
      // 刷新失败 → 清除登录态 → 跳登录
      useUserStore().logout()
      router.push('/login')
    }
    return Promise.reject(error)
  }
)
```

---

## 5. 状态管理规范

### 5.1 Store 定义规范

使用 Pinia 的 Setup Store 语法（与 Composition API 风格一致）：

```typescript
// stores/cart.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { CartItem } from '@/api/types/cart'
import { getCart, addToCart, updateCartItem, deleteCartItem } from '@/api/modules/cart'

export const useCartStore = defineStore('cart', () => {
  // --- State ---
  const items = ref<CartItem[]>([])
  const selectedIds = ref<Set<number>>(new Set())

  // --- Getters ---
  const totalCount = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))

  const selectedItems = computed(() =>
    items.value.filter(item => selectedIds.value.has(item.skuId))
  )

  const totalAmount = computed(() =>
    selectedItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
  )

  // --- Actions ---
  async function fetchCart() {
    items.value = await getCart()
  }

  async function addItem(skuId: number, quantity: number) {
    await addToCart({ skuId, quantity })
    await fetchCart()  // 重新拉取确保数据一致
  }

  function toggleSelect(skuId: number) {
    const newSet = new Set(selectedIds.value)
    if (newSet.has(skuId)) {
      newSet.delete(skuId)
    } else {
      newSet.add(skuId)
    }
    selectedIds.value = newSet
  }

  return { items, selectedIds, totalCount, selectedItems, totalAmount, fetchCart, addItem, toggleSelect }
})
```

### 5.2 Store 使用约束

| 规则 | 说明 |
|------|------|
| 只在需要时使用 Store | 优先用 props/emits，跨层级跨页面才用 Store |
| Store 不直接操作 DOM | Store 只管理数据和业务逻辑 |
| 一个 Store 一个职责 | 用户、购物车、全局配置各自独立的 Store |
| 避免循环依赖 | Store A 不引用 Store B，通过 Composable 协调多 Store |

### 5.3 组件中使用 Store

```typescript
// 在组件中使用
import { useCartStore } from '@/stores/cart'
import { storeToRefs } from 'pinia'

const cartStore = useCartStore()
// 解构响应式数据（使用 storeToRefs 保持响应性）
const { items, totalCount, totalAmount } = storeToRefs(cartStore)
// 解构方法（直接解构）
const { fetchCart, addItem } = cartStore
```

---

## 6. 路由规范

### 6.1 路由定义

```typescript
// router/routes.ts
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/products',
    name: 'product-list',            // kebab-case 命名
    component: () => import('@/views/product/ProductListPage.vue'), // 懒加载
    meta: {
      title: '商品列表',              // 必填：用于 document.title
      requiresAuth: false,           // 必填：是否需要登录
    }
  }
]
```

### 6.2 Meta 字段规范

每个路由必须声明以下 meta：

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| title | string | 是 | 页面标题，自动设置 document.title |
| requiresAuth | boolean | 是 | 是否需要登录态 |

可选 meta：

| 字段 | 类型 | 说明 |
|------|------|------|
| guest | boolean | 仅游客可访问（登录/注册页），已登录用户重定向首页 |
| keepAlive | boolean | 是否缓存页面组件 |

### 6.3 导航守卫

```typescript
// router/guards.ts
router.beforeEach((to, from, next) => {
  // 1. 设置标题
  document.title = to.meta.title ? `${to.meta.title} - ShopOnline` : 'ShopOnline'

  // 2. 需要登录但未登录
  if (to.meta.requiresAuth && !useUserStore().isLoggedIn) {
    next({ path: '/login', query: { redirect: to.fullPath } })
    return
  }

  // 3. 仅游客页面（登录/注册）
  if (to.meta.guest && useUserStore().isLoggedIn) {
    next({ path: '/' })
    return
  }

  next()
})
```

### 6.4 路由跳转

```typescript
// ✅ 推荐：命名路由跳转
router.push({ name: 'product-detail', params: { id: 123 } })
router.push({ name: 'order-list', query: { status: 'pending' } })

// ❌ 禁止：硬编码路径拼接
router.push(`/products/${id}`)
```

---

## 7. 样式规范

### 7.1 使用 Scoped SCSS

```vue
<style lang="scss" scoped>
.product-card {
  border-radius: 8px;
  padding: 16px;

  &__title {
    font-size: 16px;
    font-weight: 600;
  }

  &__price {
    color: $color-primary;   // 引用全局变量
    font-size: 20px;
  }

  &--featured {
    border: 1px solid $color-primary;
  }
}
</style>
```

### 7.2 全局变量

在 `src/style.css` 或 `src/styles/variables.scss` 中定义：

```scss
// 主题色
$color-primary: #409EFF;
$color-success: #67C23A;
$color-warning: #E6A23C;
$color-danger: #F56C6C;

// 文字色
$text-primary: #303133;
$text-regular: #606266;
$text-secondary: #909399;
$text-placeholder: #C0C4CC;

// 边框
$border-color: #DCDFE6;
$border-radius: 4px;

// 间距
$spacing-xs: 4px;
$spacing-sm: 8px;
$spacing-md: 16px;
$spacing-lg: 24px;
$spacing-xl: 32px;

// 断点
$breakpoint-sm: 768px;
$breakpoint-md: 992px;
$breakpoint-lg: 1200px;
```

### 7.3 BEM 命名

组件内使用 BEM 命名规范：

```scss
// Block
.cart-item { }

// Block__Element
.cart-item__image { }
.cart-item__title { }
.cart-item__price { }

// Block--Modifier
.cart-item--selected { }
.cart-item--out-of-stock { }
```

### 7.4 深度选择器

需要修改 Element Plus 内部样式时：

```scss
:deep(.el-input__inner) {
  border-radius: 8px;
}

:deep(.el-table) {
  .el-table__header th {
    background-color: #f5f7fa;
  }
}
```

### 7.5 样式规范禁止项

| 禁止 | 替代方案 |
|------|---------|
| `!important` | 提高选择器优先级或调整样式层级 |
| 内联样式（除动态计算的样式值） | 使用 class |
| 固定 px 值用于布局（非装饰性） | 使用 flex/grid + 相对单位 |
| 深层嵌套（> 4 层） | 拆分组件或扁平化选择器 |
| 全局样式污染 | 必须使用 scoped |

---

## 8. 命名规范

### 8.1 变量命名

```typescript
// ✅ 推荐
const productList = ref<Product[]>([])           // 名词或名词短语
const isLoading = ref(false)                      // boolean: is + 形容词
const hasError = ref(false)                       // boolean: has + 名词
const selectedId = ref<number | null>(null)       // 被选中的状态: 过去分词 + 名词

// ❌ 禁止
const list = ref([])                               // 过于模糊
const flag = ref(false)                            // 语义不明确
const p = ref<Product[]>([])                       // 缩写（除非业界通用如 id/url）
```

### 8.2 函数命名

```typescript
// ✅ 推荐
function handleSubmit() {}                         // 事件处理: handle + 事件名
function fetchProducts() {}                        // 数据获取: fetch + 名词
function formatPrice() {}                          // 格式化: format + 名词
function validateEmail() {}                        // 校验: validate + 名词
function goToPage() {}                             // 导航: goTo + 目标

// ❌ 禁止
function submit() {}                               // 缺少上下文
function getData() {}                              // 过于模糊
function doSomething() {}                          // 语义不明
```

### 8.3 常量命名

```typescript
// ✅ 推荐
const MAX_ADDRESS_COUNT = 20
const ORDER_STATUS_MAP = { ... } as const
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

// ❌ 禁止
const maxAddressCount = 20                         // 非 SCREAMING_SNAKE_CASE
```

### 8.4 组件命名

```typescript
// ✅ 推荐
components: {
  ProductCard,          // PascalCase
  AppHeader,
  DefaultLayout,
}

// Template 中使用 kebab-case（Vue 自动转换）
<ProductCard :product="item" />
<AppHeader />
```

---

## 9. Git 工作流规范

### 9.1 分支策略

```
main                    # 生产环境代码
  ├── develop           # 开发集成分支
  │   ├── feature/*     # 功能分支：feature/product-list, feature/shopping-cart
  │   ├── fix/*         # 修复分支：fix/cart-total-error
  │   └── refactor/*    # 重构分支：refactor/api-layer
  ├── release/*         # 发布分支：release/v1.0.0
  └── hotfix/*          # 紧急修复：hotfix/payment-crash
```

### 9.2 Commit 规范

使用 Conventional Commits：

```
<type>(<scope>): <subject>

[optional body]
```

| type | 说明 | 示例 |
|------|------|------|
| feat | 新功能 | `feat(product): add product list page` |
| fix | 修复 bug | `fix(cart): correct total amount calculation` |
| refactor | 重构 | `refactor(api): extract token refresh logic` |
| style | 样式调整 | `style(home): adjust banner height on mobile` |
| docs | 文档 | `docs: update README with setup guide` |
| chore | 构建/工具 | `chore: upgrade vite to 5.2` |
| perf | 性能优化 | `perf(list): add virtual scroll for product list` |

### 9.3 代码提交前检查

- `npm run lint` 通过（零 Error，零 Warning）
- `npm run type-check` 通过（TypeScript 编译无错误）
- `npm run build` 正常构建
- 所有新增代码有对应的类型定义
- 关键逻辑有注释说明

---

## 10. 代码审查清单

### 10.1 通用检查

- [ ] 文件命名符合规范
- [ ] import 顺序正确
- [ ] TypeScript 类型完备，无 `any`
- [ ] 没有 console.log 残留（除开发调试外的临时日志）
- [ ] 没有注释掉的代码块
- [ ] 魔法数字替换为有意义的常量

### 10.2 组件检查

- [ ] 使用 `<script setup lang="ts">`
- [ ] Props 有完整的 TypeScript 类型定义
- [ ] Emits 有完整的 TypeScript 类型定义
- [ ] v-for 有正确的 `:key`
- [ ] 组件代码不超过 300 行
- [ ] 样式使用 scoped

### 10.3 业务逻辑检查

- [ ] 错误处理完整（网络错误、空数据、异常状态）
- [ ] 加载状态有骨架屏或 loading 动画
- [ ] 空数据有空状态占位
- [ ] 表单有完整的前端校验
- [ ] 确认类操作有二次确认弹窗
- [ ] 金额计算使用 `formatPrice` 统一格式化

### 10.4 性能检查

- [ ] 路由是否使用懒加载
- [ ] 大列表是否有分页/虚拟滚动
- [ ] 搜索输入是否有防抖
- [ ] 图片是否有懒加载
- [ ] computed 替代了复杂的模板表达式

### 10.5 API 检查

- [ ] API 函数定义在 `api/modules/` 对应文件中
- [ ] 请求/响应类型在 `api/types/` 中定义
- [ ] 没有在组件中直接创建 Axios 实例
- [ ] Token 处理逻辑在拦截器中，不在业务代码中

---

> **本规范优先级**: 本规范 > Element Plus 官方推荐 > Vue 3 官方风格指南。
>
> **执行工具**: ESLint + Prettier 配置文件应覆盖本规范中所有可自动化检查的规则。
>
> **持续改进**: 发现规范不合理或遗漏之处，通过 PR 更新本文档。
