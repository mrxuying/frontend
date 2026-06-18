# ShopOnline 用户端前端 — 代码结构详解

## 目录

1. [项目概述](#1-项目概述)
2. [技术栈全景](#2-技术栈全景)
3. [代码结构总图](#3-代码结构总图)
4. [入口剖析：从 index.html 到页面渲染](#4-入口剖析从-indexhtml-到页面渲染)
5. [核心基础设施层](#5-核心基础设施层)
6. [路由系统](#6-路由系统)
7. [状态管理](#7-状态管理)
8. [API 层设计](#8-api-层设计)
9. [视图层](#9-视图层)
10. [组件体系](#10-组件体系)
11. [Composable 复用层](#11-composable-复用层)
12. [工具函数层](#12-工具函数层)
13. [构建与部署](#13-构建与部署)
14. [工程质量保障](#14-工程质量保障)

---

## 1. 项目概述

ShopOnline 是一个基于 **Vue 3** 构建的 **B2C 电商网站用户端 SPA（单页应用）**，为消费者提供商品浏览、搜索、购物车、下单、支付等一站式购物体验。前后端分离架构，后端对接 Spring Boot API Server，通过 HTTP JSON 通信。

### 1.1 核心指标

| 维度 | 说明 |
|------|------|
| 页面数量 | 15 个业务页面 + 2 个错误页面 |
| 通用组件 | 8 个（Header/Footer/ProductCard/SearchBar/SkeletonLoader/EmptyState/Pagination/ImageCarousel） |
| 布局组件 | 2 个（DefaultLayout / UserLayout） |
| Composable | 3 个（usePagination / useDebounce / useCountdown） |
| Pinia Store | 3 个（user / cart / app） |
| API 模块 | 5 个（user / product / cart / order / payment） |
| 单元测试 | composables + utils 全覆盖 |

---

## 2. 技术栈全景

### 2.1 核心框架与库

```
┌─────────────────────────────────────────────────────────────┐
│                        技术栈矩阵                            │
├───────────────┬──────────┬──────────────────────────────────┤
│ 层级           │ 技术      │ 版本       │ 职责                  │
├───────────────┼──────────┼───────────┼──────────────────────┤
│ 前端框架       │ Vue 3    │ ^3.5.34   │ 响应式 UI 框架         │
│ 类型系统       │ TypeScript│ ~6.0.2   │ 静态类型检查           │
│ 构建工具       │ Vite     │ ^8.0.12   │ 开发服务器 + 生产打包   │
│ UI 组件库      │ Element Plus│ ^2.9.7│ 企业级 UI 组件          │
│ 状态管理       │ Pinia    │ ^2.3.1    │ 响应式状态管理         │
│ 路由管理       │ Vue Router│ ^4.5.1   │ SPA 路由 + 导航守卫    │
│ HTTP 客户端    │ Axios    │ ^1.7.9    │ HTTP 请求 + 拦截器     │
│ CSS 预处理     │ Sass     │ ^1.83.4   │ SCSS 变量/嵌套/混合    │
│ XSS 防护       │ DOMPurify│ ^3.4.9    │ 富文本 HTML 清洗       │
├───────────────┼──────────┼───────────┼──────────────────────┤
│ 代码检查       │ ESLint   │ ^9.18.0   │ JS/TS/Vue 静态分析     │
│ 代码格式化     │ Prettier │ ^3.4.2    │ 统一代码风格           │
│ 单元测试       │ Vitest   │ ^4.1.8    │ 基于 Vite 的测试框架   │
│ 类型检查       │ vue-tsc  │ ^3.2.8    │ Vue + TS 类型校验      │
│ 自动导入       │ unplugin-auto-import│ ^20.3.0│ API 自动导入    │
│ 组件按需导入   │ unplugin-vue-components│ ^32.1.0│ 组件自动注册│
│ Gzip 压缩      │ vite-plugin-compression│ ^0.5.1│ 构建压缩     │
└───────────────┴──────────┴───────────┴──────────────────────┘
```

### 2.2 技术选型原理

**为什么选择 Vue 3 Composition API？**
- `setup` 语法糖允许按逻辑关注点组织代码，而非按选项（data/methods/computed）分散
- 通过 `ref` / `reactive` 实现细粒度响应式，基于 ES6 Proxy，性能优于 Vue 2 的 `Object.defineProperty`
- `composable` 模式（组合式函数）替代 Mixin，解决命名冲突和来源不清晰问题

**为什么选择 Pinia 而非 Vuex？**
- Pinia 是 Vue 官方新一代状态管理库，原生支持 TypeScript 类型推导
- 采用 Setup Store 语法，与 Composition API 风格完全一致
- 模块化设计，无需嵌套 modules，天然支持代码分割
- 去除了 Mutation 概念，Actions 直接修改 State，简化心智模型

**为什么选择 Vite？**
- 基于浏览器原生 ES Module 的开发服务器，冷启动几乎瞬时完成
- HMR（模块热替换）速度与项目规模无关，始终保持在毫秒级
- 底层使用 esbuild 进行预构建（依赖打包速度是 Webpack 的 10-100 倍）
- 生产构建使用 Rollup，支持 Tree Shaking 和代码分割

---

## 3. 代码结构总图

```
frontend/
│
├── 📄 index.html                          # SPA 入口 HTML
├── 📄 package.json                        # 依赖与脚本
├── 📄 vite.config.ts                      # Vite 构建配置
├── 📄 tsconfig.json                       # TypeScript 项目引用
├── 📄 tsconfig.app.json                   # 应用 TS 配置（严格模式）
├── 📄 tsconfig.node.json                  # Node 端 TS 配置
├── 📄 eslint.config.js                    # ESLint Flat Config
├── 📄 .prettierrc                         # Prettier 格式化配置
├── 📄 vitest.config.ts                    # Vitest 测试配置
├── 📄 Dockerfile                          # 多阶段 Docker 构建
├── 📄 nginx.conf                          # Nginx 部署配置
├── 📁 .env / .env.development / .env.production  # 环境变量
├── 📁 public/                             # 静态资源（不经过构建）
│   ├── favicon.svg
│   └── icons.svg
│
└── 📁 src/                                # 源码目录
    │
    ├── 📄 main.ts                         # 应用入口：创建 Vue 实例
    ├── 📄 App.vue                         # 根组件：挂载 DefaultLayout
    ├── 📄 style.css                       # 全局样式变量、Reset、工具类
    │
    ├── 📁 api/ .......................... API 请求层
    │   ├── 📄 index.ts                    # Axios 实例 + 拦截器（Token/401/错误处理）
    │   ├── 📁 modules/                    # 按业务模块拆分
    │   │   ├── user.ts                    # 用户 API（登录/注册/地址等 10 个接口）
    │   │   ├── product.ts                 # 商品 API（分类/列表/详情/搜索/评价 5 个接口）
    │   │   ├── cart.ts                    # 购物车 API（增删改查/全选 5 个接口）
    │   │   ├── order.ts                   # 订单 API（创建/列表/详情/取消/收货 5 个接口）
    │   │   └── payment.ts                 # 支付 API（发起/查询 2 个接口）
    │   └── 📁 types/                      # API 请求/响应类型定义
    │       ├── user.ts                    # 用户 & 地址 & 通用包装类型
    │       ├── product.ts                 # 商品/分类/SKU/评价类型
    │       ├── cart.ts                    # 购物车类型
    │       ├── order.ts                   # 订单类型
    │       └── payment.ts                 # 支付类型
    │
    ├── 📁 components/ .................... 组件层
    │   ├── 📁 common/                     # 通用业务组件（8 个）
    │   │   ├── AppHeader.vue              # 全局头部（导航/搜索/用户菜单）
    │   │   ├── AppFooter.vue              # 全局底部
    │   │   ├── ProductCard.vue            # 商品卡片（图片懒加载）
    │   │   ├── SearchBar.vue              # 搜索栏（防抖 300ms）
    │   │   ├── SkeletonLoader.vue         # 骨架屏（card/list/detail 三种形态）
    │   │   ├── EmptyState.vue             # 空数据占位
    │   │   ├── Pagination.vue             # 分页组件
    │   │   └── ImageCarousel.vue          # 图片轮播（缩略图导航 + 懒加载）
    │   └── 📁 layout/                     # 布局组件（2 个）
    │       ├── DefaultLayout.vue          # 默认布局（Header + <router-view> + Footer）
    │       └── UserLayout.vue             # 用户中心布局（侧边栏 + <router-view>）
    │
    ├── 📁 composables/ .................. 组合式函数层
    │   ├── usePagination.ts               # 分页逻辑（currentPage/pageSize/total/totalPages）
    │   ├── useDebounce.ts                 # 防抖（响应式 + 函数式两种形态）
    │   └── useCountdown.ts                # 倒计时（时/分/秒拆解 + 自动清理）
    │
    ├── 📁 router/ ....................... 路由层
    │   ├── 📄 index.ts                    # 路由实例创建（createRouter + createWebHistory）
    │   ├── 📄 routes.ts                   # 路由表（15 个业务路由 + 404/403，全部懒加载）
    │   └── 📄 guards.ts                   # 导航守卫（标题设置 + 认证检查 + 游客拦截）
    │
    ├── 📁 stores/ ....................... 状态管理层
    │   ├── 📄 index.ts                    # Pinia 实例创建
    │   ├── 📄 user.ts                     # 用户 Store（Token/登录态/个人信息）
    │   ├── 📄 cart.ts                     # 购物车 Store（商品列表/金额/选中态）
    │   └── 📄 app.ts                      # 应用 Store（分类数据/搜索关键词/全局 Loading）
    │
    ├── 📁 utils/ ........................ 工具函数层
    │   ├── 📄 format.ts                   # formatPrice / formatDate / maskPhone / formatNumber
    │   ├── 📄 validate.ts                 # 手机号/密码/用户名校验 + Element Plus 表单规则
    │   ├── 📄 storage.ts                  # localStorage/sessionStorage 安全封装
    │   ├── 📄 spec-parser.ts              # SKU 规格 JSON 解析 + 评论图片解析
    │   ├── 📄 sanitize.ts                 # DOMPurify HTML 清洗（XSS 防护）
    │   ├── 📄 constants.ts                # 业务常量（订单状态/支付方式/排序选项）
    │   └── 📄 confirm.ts                  # 二次确认弹窗封装（ElMessageBox）
    │
    ├── 📁 views/ ........................ 页面视图层（15 个业务页面）
    │   ├── 📁 home/
    │   │   └── HomePage.vue               # 首页（轮播/分类导航/热门推荐/新品）
    │   ├── 📁 product/
    │   │   ├── ProductListPage.vue        # 商品列表（筛选/排序/分页）
    │   │   ├── ProductDetailPage.vue      # 商品详情（图片轮播/规格选择/评价）
    │   │   └── SearchResultPage.vue       # 搜索结果
    │   ├── 📁 cart/
    │   │   └── CartPage.vue              # 购物车（全选/数量修改/删除/去结算）
    │   ├── 📁 order/
    │   │   ├── CheckoutPage.vue           # 确认订单（地址选择/商品清单/提交）
    │   │   ├── OrderListPage.vue          # 订单列表（状态 Tab/分页）
    │   │   ├── OrderDetailPage.vue        # 订单详情（进度条/物流/操作按钮）
    │   │   └── PaymentPage.vue            # 支付页（支付方式/二维码/轮询结果）
    │   ├── 📁 user/
    │   │   ├── LoginPage.vue              # 登录
    │   │   ├── RegisterPage.vue           # 注册
    │   │   ├── ProfilePage.vue            # 个人资料
    │   │   ├── AddressPage.vue            # 地址管理（增删改查）
    │   │   └── ChangePasswordPage.vue     # 修改密码
    │   └── 📁 error/
    │       ├── NotFoundPage.vue           # 404
    │       └── ForbiddenPage.vue          # 403
    │
    └── 📁 types/ ........................ 全局类型声明
        └── global.d.ts                    # Vite 环境变量类型 + .vue 模块声明
```

---

## 4. 入口剖析：从 index.html 到页面渲染

### 4.1 加载链路

```
浏览器输入 URL
    │
    ▼
┌──────────────────────────────────────────────────────────┐
│  index.html                                              │
│  ┌────────────────────────────────────────────────────┐  │
│  │ <div id="app"></div>                               │  │
│  │ <script type="module" src="/src/main.ts"></script> │  │
│  └────────────────────────────────────────────────────┘  │
│  Vite 开发服务器拦截 .ts 请求，进行即时转译               │
└──────────────────────┬───────────────────────────────────┘
                       │ ES Module 加载
                       ▼
┌──────────────────────────────────────────────────────────┐
│  src/main.ts — 应用 Bootstrap                            │
│                                                          │
│  1. createApp(App)           ← 创建 Vue 应用实例         │
│  2. app.config.errorHandler  ← 注册全局 Vue 错误处理器   │
│  3. app.use(pinia)           ← 安装 Pinia 状态管理       │
│  4. app.use(router)          ← 安装 Vue Router           │
│  5. app.use(ElementPlus)     ← 安装 Element Plus 组件库  │
│  6. app.mount('#app')        ← 挂载到 DOM                │
└──────────────────────┬───────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────┐
│  src/App.vue — 根组件                                    │
│  ┌────────────────────────────────────────────────────┐  │
│  │ <DefaultLayout>                                    │  │
│  │   ├── <AppHeader />     ← 全局头部                 │  │
│  │   ├── <router-view />   ← 根据 URL 渲染对应页面    │  │
│  │   └── <AppFooter />     ← 全局底部                 │  │
│  │ </DefaultLayout>                                   │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────┬───────────────────────────────────┘
                       │ Vue Router 解析 URL
                       ▼
┌──────────────────────────────────────────────────────────┐
│  路由守卫 (guards.ts)                                    │
│  1. 设置 document.title                                 │
│  2. 检查 requiresAuth → 未登录跳 /login                 │
│  3. 检查 guest → 已登录跳首页                            │
└──────────────────────┬───────────────────────────────────┘
                       │
                       ▼
               渲染对应 Page 组件
```

### 4.2 main.ts 详细解读

```typescript
// 文件: src/main.ts
import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import { ElMessage } from 'element-plus'
import 'element-plus/dist/index.css'    // Element Plus 全局样式
import './style.css'                      // 项目全局样式（CSS 变量 + Reset）
import App from './App.vue'
import router from './router'            // 路由实例（含守卫）
import pinia from './stores'             // Pinia 实例

const app = createApp(App)

// 全局 Vue 错误处理器 — 兜底捕获组件渲染/生命周期/侦听器中的未处理异常
app.config.errorHandler = (err, _instance, info) => {
  console.error('[Global Error]', err, info)
  // API 错误已由 Axios 拦截器处理，避免重复提示
  if (err instanceof Error && !err.message.includes('请求') && !err.message.includes('网络')) {
    ElMessage.error('页面发生异常，请刷新重试')
  }
}

// 插件安装顺序：Pinia → Router → Element Plus
// Pinia 必须先于 Router 安装，因为路由守卫中会使用 useUserStore()
app.use(pinia)
app.use(router)
app.use(ElementPlus)

app.mount('#app')
```

### 4.3 Vite 构建配置原理

```typescript
// 文件: vite.config.ts
export default defineConfig({
  plugins: [
    vue(),                           // SFC (.vue) 编译支持
    AutoImport({                     // 自动导入：ref/reactive 等无需手动 import
      resolvers: [ElementPlusResolver()],
    }),
    Components({                     // 组件自动注册：Element Plus 组件无需手动 import
      resolvers: [ElementPlusResolver()],
    }),
    viteCompression({                // Gzip 压缩：构建时生成 .gz 文件
      verbose: true,
      threshold: 10240,              // 10KB 以上才压缩
      algorithm: 'gzip',
      ext: '.gz',
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),  // @ 别名指向 src/
    },
  },
})
```

**两个 unplugin 插件原理：**

1. **unplugin-auto-import**：在编译时自动生成 `auto-imports.d.ts` 类型声明文件，并注入 `import { ref, computed } from 'vue'` 等语句。开发者在组件中直接使用 `ref()` 而无需手动导入。

2. **unplugin-vue-components**：扫描模板中使用的组件标签，自动生成 `components.d.ts` 并在编译时注入对应的 import 语句。例如 `<el-button>` 会被自动解析为 Element Plus 的 Button 组件。

---

## 5. 核心基础设施层

### 5.1 TypeScript 严格模式配置

```json
// 文件: tsconfig.app.json
{
  "extends": "@vue/tsconfig/tsconfig.dom.json",  // Vue 官方 DOM 环境基础配置
  "compilerOptions": {
    "strict": true,                    // 启用所有严格检查
    "noUnusedLocals": true,            // 未使用的局部变量报错
    "noUnusedParameters": true,        // 未使用的参数报错
    "noFallthroughCasesInSwitch": true, // switch 穿透报错
    "forceConsistentCasingInFileNames": true, // 文件名大小写一致
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] }      // 路径别名映射
  },
  "include": ["src/**/*.ts", "src/**/*.tsx", "src/**/*.vue"]
}
```

采用 **TypeScript 项目引用（Project References）** 模式：
- `tsconfig.json` 作为根配置，通过 `references` 指向 `tsconfig.app.json` 和 `tsconfig.node.json`
- 分离应用代码和 Node 端代码（Vite 配置等）的编译上下文，提升编译速度

### 5.2 全局样式系统（CSS 自定义属性）

```
style.css 分层结构：

1. CSS 自定义属性（:root 变量）
   ├── 主题色：--color-primary/success/warning/danger
   ├── 文字色：--text-primary/regular/secondary/placeholder
   ├── 边框：--border-color, --border-radius
   ├── 间距：--spacing-xs(4px) ~ --spacing-xl(32px)
   ├── 断点：--breakpoint-sm(768px)/md(992px)/lg(1200px)
   └── 背景：--bg-page(#f5f7fa), --bg-white(#fff)

2. 全局 Reset
   ├── box-sizing: border-box（统一盒模型）
   ├── margin/padding 清零
   ├── 字体平滑渲染（antialiased）
   └── 默认字体栈（系统字体 + 中文字体回退）

3. 通用工具类
   ├── 排版：.text-center, .text-right
   ├── 弹性布局：.flex-center, .flex-between
   ├── 文字省略：.text-ellipsis（单行）, .text-ellipsis-2（两行）
   ├── 价格样式：.price-text, .price-text--large/medium/small
   └── 响应式工具：.hide-on-mobile, .hide-on-desktop
```

设计理念：
- 使用 CSS 自定义属性（变量）而非 SCSS 变量，原因：CSS 变量可以在运行时修改（如主题切换），且可以在 Element Plus 组件内部通过 `:root` 继承
- 间距使用 4px 基准的倍数系统（4/8/16/24/32），保证视觉节奏一致
- 组件内部样式使用 `scoped` + BEM 命名，与全局样式完全隔离

---

## 6. 路由系统

### 6.1 路由架构

```
src/router/
├── index.ts      # 路由实例创建 + 守卫注册
├── routes.ts     # 路由表定义（15 个业务路由）
└── guards.ts     # 导航守卫逻辑
```

### 6.2 路由实例创建

```typescript
// 文件: src/router/index.ts
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),  // HTML5 History 模式（无 # 号）
  routes,                        // 路由表
})

setupGuards(router)  // 注册全局导航守卫
```

选择 `createWebHistory` 而非 `createWebHashHistory` 的原因：
- URL 更美观（无 `#` 号），对 SEO 更友好
- 需要 Nginx 配置 `try_files $uri /index.html` 配合（已在 `nginx.conf` 中配置）

### 6.3 路由表设计

```
路由分类：

公开路由（无需登录）
├── /                      首页
├── /products              商品列表
├── /products/:id          商品详情
├── /search                搜索结果
├── /login                 登录（仅游客）
├── /register              注册（仅游客）
├── /403                   禁止访问
└── /:pathMatch(.*)*       404

需登录路由
├── /cart                  购物车
├── /checkout              确认订单
├── /orders                订单列表
├── /orders/:id            订单详情
├── /pay/:orderNo          支付
└── /user （嵌套路由，UserLayout）
    ├── /user/profile      个人资料
    ├── /user/address      收货地址
    └── /user/change-password  修改密码
```

**关键设计决策：**

1. **全部路由懒加载**：每个页面组件使用 `() => import('@/views/...')` 动态导入，Vite/Rollup 会自动按页面拆分 chunk，减少首屏 JS 体积。

2. **Meta 字段规范**：
   - `title`（必填）：自动设置 `document.title`
   - `requiresAuth`（必填）：是否需要登录态
   - `guest`（可选）：标记仅游客可访问（登录/注册页），已登录用户自动重定向到首页

3. **嵌套路由**：`/user` 路径使用 `UserLayout` 作为父组件，子路由（profile/address/change-password）渲染在 `<router-view>` 中，实现侧边栏布局复用。

### 6.4 导航守卫

```typescript
// 文件: src/router/guards.ts
router.beforeEach(async (to, _from, next) => {
  // 第一步：设置页面标题
  document.title = to.meta.title ? `${to.meta.title} - ShopOnline` : 'ShopOnline'

  const userStore = useUserStore()

  // 第二步：需要登录但未登录 → 携带 redirect 参数跳转登录页
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next({ path: '/login', query: { redirect: to.fullPath } })
    return
  }

  // 第三步：仅游客页面（登录/注册）已登录 → 重定向首页
  if (to.meta.guest && userStore.isLoggedIn) {
    next({ path: '/' })
    return
  }

  next()
})
```

守卫执行流程确保了 **认证状态** 与 **页面访问权限** 的一致性：未登录用户访问购物车等需认证页面时，会被重定向到登录页，并在 URL 中携带 `redirect` 参数，登录成功后可直接跳回目标页面。

---

## 7. 状态管理

### 7.1 Pinia Setup Store 模式

项目统一使用 Pinia 的 **Setup Store** 语法，与 Vue 3 Composition API 风格完全一致：

```typescript
// 文件: src/stores/user.ts（示例结构）
export const useUserStore = defineStore('user', () => {
  // --- State（使用 ref 定义）---
  const userId = ref<number | null>(null)
  const accessToken = ref<string | null>(null)

  // --- Getters（使用 computed 定义）---
  const isLoggedIn = computed(() => !!accessToken.value)

  // --- Actions（使用普通函数定义）---
  async function login(data: UserLoginDTO) { ... }
  function logout() { ... }

  // 导出给组件使用
  return { userId, accessToken, isLoggedIn, login, logout }
})
```

### 7.2 三大 Store 详解

#### User Store（`stores/user.ts`）

```
状态结构：
├── userId: number | null          # 用户 ID
├── username: string | null        # 用户名
├── nickname: string | null        # 昵称
├── avatar: string | null          # 头像 URL
├── accessToken: string | null     # JWT Access Token（仅存在内存）
└── isLoggedIn: computed           # 派生状态：!!accessToken

核心 Action：
├── register(data)                 # 注册 → POST /api/user/register
├── login(data)                    # 登录 → POST /api/user/login → 存储 Token
├── refreshToken()                 # 刷新 Token → POST /api/user/refresh
├── setAuth(data)                  # 内部方法：设置 Token + 持久化 RefreshToken
├── logout()                       # 清除所有状态 + 移除 RefreshToken
├── fetchProfile()                 # 获取个人信息
├── updateProfile(data)            # 修改个人信息
├── updatePassword(data)           # 修改密码
└── restoreSession()              # 从 localStorage 恢复登录态
```

**Token 安全策略：**
- `accessToken` 仅存储在 Pinia 内存中（页面刷新即丢失），不在 localStorage 持久化，降低 XSS 攻击窃取 Token 的风险
- `refreshToken` 存储在 localStorage（通过 `storage.set(REFRESH_TOKEN_KEY, ...)`），用于在 accessToken 过期后获取新的 accessToken
- 页面刷新后，通过调用 `refreshToken()` 重新获取 accessToken

#### Cart Store（`stores/cart.ts`）

```
状态结构（直接映射后端 CartVO）：
├── items: CartItemVO[]            # 购物车商品列表
├── totalAmount: number            # 选中商品总金额（后端计算）
├── totalQuantity: number          # 选中商品总数量（后端计算）
├── allSelected: boolean           # 是否全选
├── isEmpty: computed              # 购物车是否为空
├── selectedItems: computed        # 选中商品列表
└── selectedCount: computed        # 选中商品数量

核心 Action：
├── fetchCart()                    # GET /api/cart → 替换整个 state
├── addToCart(data)                # POST /api/cart → 重新拉取
├── updateQuantity(skuId, qty)     # PUT /api/cart/{skuId}?quantity=N → 重新拉取
├── removeItem(skuId)              # DELETE /api/cart/{skuId} → 重新拉取
├── selectAll(selected)            # PUT /api/cart/select-all → 重新拉取
└── clearCart()                    # 清空本地状态
```

**设计关键点：** 所有修改操作（增删改选）后都调用 `fetchCart()` 重新拉取数据，而不在本地乐观更新。这是因为：
- 后端已计算好 `totalAmount` / `totalQuantity` / `allSelected` 等聚合值
- 以服务端为准，确保价格、库存等关键数据的一致性
- 避免本地计算与后端计算出现偏差（如优惠、运费等复杂逻辑）

#### App Store（`stores/app.ts`）

```
状态结构：
├── categories: CategoryVO[]       # 商品分类树（全局缓存）
├── loading: boolean               # 全局加载状态
└── searchKeyword: string          # 当前搜索关键词

核心 Action：
├── fetchCategories()              # 获取分类数据（带缓存：已获取则跳过）
├── setSearchKeyword(keyword)      # 设置搜索关键词
└── setLoading(value)              # 设置加载状态
```

### 7.3 组件中使用 Store 的最佳实践

```typescript
import { useCartStore } from '@/stores/cart'
import { storeToRefs } from 'pinia'

const cartStore = useCartStore()

// ✅ 使用 storeToRefs 解构响应式数据（保持响应性）
const { items, totalCount, totalAmount } = storeToRefs(cartStore)

// ✅ 直接解构 Actions（不需要响应性）
const { fetchCart, addItem } = cartStore
```

`storeToRefs` 的原理：将 Store 中的 `ref` 和 `computed` 转换为保持响应性的 `Ref` 对象，而 Actions（普通函数）不会被包装。

---

## 8. API 层设计

### 8.1 Axios 实例架构

```
src/api/
├── index.ts        # Axios 实例创建 + 请求/响应拦截器（核心枢纽）
├── modules/        # 按业务模块拆分的 API 函数（纯函数，无副作用）
│   ├── user.ts     # 每个函数返回 Promise<T>
│   ├── product.ts  # 每个函数调用 http.get/post/put/delete
│   ├── cart.ts
│   ├── order.ts
│   └── payment.ts
└── types/          # 与后端 Swagger Schema 一一对应的类型定义
    ├── user.ts     # DTO（请求参数）+ VO（响应实体）
    ├── product.ts
    ├── cart.ts
    ├── order.ts
    └── payment.ts
```

### 8.2 请求拦截器

```typescript
// 文件: src/api/index.ts — 请求拦截器
http.interceptors.request.use((config) => {
  const userStore = useUserStore()
  if (userStore.accessToken) {
    // 自动为每个请求附加 JWT Token
    config.headers.Authorization = `Bearer ${userStore.accessToken}`
  }
  return config
})
```

### 8.3 响应拦截器（核心）

响应拦截器是整个 API 层最复杂的部分，承担以下职责：

```
HTTP Response
    │
    ▼
┌─────────────────────────────────────────────┐
│ 1. 解包后端统一返回 Result<T>                │
│    code === 200 → 返回 response.data.data   │
│    code !== 200 → ElMessage.error + reject  │
├─────────────────────────────────────────────┤
│ 2. 网络错误处理（无 response）               │
│    自动重试 1 次（1 秒延迟）                  │
│    重试仍失败 → "网络异常" Toast              │
├─────────────────────────────────────────────┤
│ 3. 401 Token 过期处理                        │
│    ┌─ 有 refreshToken → 调用 refresh 接口   │
│    │   ├─ 成功 → 更新 Token → 重试原请求     │
│    │   └─ 失败 → 清除登录态 → 跳转 /login    │
│    └─ 无 refreshToken → 直接登出            │
│    并发请求排队机制：                          │
│    正在刷新时，其他 401 请求挂起到队列        │
│    刷新成功后，批量重试所有挂起请求           │
├─────────────────────────────────────────────┤
│ 4. 403 禁止访问 → 跳转 /403                  │
├─────────────────────────────────────────────┤
│ 5. 5xx 服务器错误 → 自动重试 1 次            │
│    重试仍失败 → "服务器繁忙" Toast            │
├─────────────────────────────────────────────┤
│ 6. 其他错误 → 提取 message → Toast 提示      │
└─────────────────────────────────────────────┘
```

**Token 刷新并发控制机制详解：**

```typescript
let isRefreshing = false                    // 刷新锁
let pendingRequests: Array<(token: string) => void> = []  // 挂起队列

// 场景：用户打开购物车页面，同时发起 3 个请求
// 当 accessToken 过期时，3 个请求都可能收到 401

// 请求 A 先到达 401 处理逻辑：
//   isRefreshing = true
//   发起 refreshToken() 请求

// 请求 B、C 到达 401 处理逻辑：
//   检测到 isRefreshing = true
//   将重试函数推入 pendingRequests 队列
//   返回 Promise（等待 resolve）

// refreshToken() 成功后：
//   processPendingRequests(newToken)
//   → 遍历 pendingRequests，逐个调用 callback(newToken)
//   → 队列中的 Promise resolve，B、C 用新 token 重试
```

### 8.4 API 模块函数示例

```typescript
// 文件: src/api/modules/product.ts
import http from '@/api'
import type { ProductQueryDTO, ProductDetailVO, ProductPageResult } from '@/api/types/product'

// 获取商品列表（分页+筛选+排序）
export function getProducts(params: ProductQueryDTO): Promise<ProductPageResult> {
  return http.get('/products', { params })
  // http.get 返回的是 AxiosResponse，经响应拦截器解包后直接返回 Result.data（即 ProductPageResult）
}

// 获取商品详情
export function getProductDetail(id: number): Promise<ProductDetailVO> {
  return http.get(`/products/${id}`)
}
```

关键设计原则：
- API 函数只负责发起请求和返回类型化 Promise，不处理错误（由拦截器统一处理）
- 请求参数类型（DTO）和响应类型（VO）都在 `api/types/` 中明确定义
- 函数命名遵循 CRUD 规范：`getXxx` / `createXxx` / `updateXxx` / `deleteXxx`

### 8.5 类型体系

```
类型层级：

api/types/user.ts
├── Result<T>              # 后端统一返回结构 { code, message, data, timestamp, success }
├── PageResult<T>          # 后端分页结构 { total, pageNum, pageSize, records }
├── UserRegisterDTO        # 注册请求参数
├── UserLoginDTO           # 登录请求参数
├── UserLoginVO            # 登录/刷新返回
├── UserProfileVO          # 个人信息
├── UserAddressDTO         # 地址请求参数
├── UserAddressVO          # 地址响应
└── ...

api/types/product.ts
├── ProductQueryDTO        # 商品查询参数
├── ProductSearchDTO       # 商品搜索参数
├── CategoryVO             # 分类（递归 children）
├── ProductVO              # 商品列表项
├── ProductDetailVO        # 商品详情（含 SKU + 图片 + 富文本）
├── ProductSkuVO           # 商品 SKU（specInfo 为 JSON 字符串）
├── ProductReviewVO        # 商品评价（images 为 JSON 字符串）
└── ProductPageResult      # 商品列表分页结果
```

**类型复用关系：**
- `api/types/user.ts` 定义了 `Result<T>` 和 `PageResult<T>`，被其他所有类型模块引用
- `api/types/product.ts` 的 `ProductPageResult = PageResult<ProductVO>`
- `api/types/order.ts` 的 `OrderPageResult = PageResult<OrderVO>`

---

## 9. 视图层

### 9.1 页面组件总览

```
页面按照业务流程分为五个业务域：

商品域（公开）
├── HomePage.vue            首页 — 轮播/分类导航/热门推荐/新品上市
├── ProductListPage.vue     商品列表 — 分类筛选/排序/分页
├── ProductDetailPage.vue   商品详情 — 图片轮播/规格选择/加入购物车
└── SearchResultPage.vue    搜索结果 — 关键词展示/商品列表

交易域（需登录）
├── CartPage.vue            购物车 — 全选/数量修改/删除/去结算
├── CheckoutPage.vue        确认订单 — 地址选择/商品清单/提交订单
├── PaymentPage.vue         支付页 — 支付方式/二维码/轮询结果
├── OrderListPage.vue       订单列表 — 状态 Tab/分页
└── OrderDetailPage.vue     订单详情 — 状态进度条/物流/操作按钮

用户域
├── LoginPage.vue           登录（仅游客）
├── RegisterPage.vue        注册（仅游客）
├── ProfilePage.vue         个人资料（需登录）
├── AddressPage.vue         地址管理（需登录）
└── ChangePasswordPage.vue  修改密码（需登录）

错误域
├── NotFoundPage.vue        404
└── ForbiddenPage.vue       403
```

### 9.2 典型页面数据流分析：ProductDetailPage

以最复杂的商品详情页为例，展示完整的数据流：

```
┌─────────────────────────────────────────────────────┐
│  ProductDetailPage 数据流                             │
├─────────────────────────────────────────────────────┤
│                                                       │
│  1. 路由参数监听                                      │
│     watch(() => route.params.id, () => fetchProduct())│
│                                                       │
│  2. 数据获取                                          │
│     fetchProduct()                                    │
│     ├── getProductDetail(Number(route.params.id))     │
│     │   → http.get(`/products/${id}`)                 │
│     │   → 响应拦截器解包 Result → ProductDetailVO      │
│     └── product.value = 响应数据                       │
│                                                       │
│  3. 数据派生（computed）                               │
│     product (ProductDetailVO)                         │
│     ├── parsedSkus        # SKU + specMap 解析后对象   │
│     ├── specDimensions    # 规格维度列表               │
│     ├── selectedSku       # 当前选中的 SKU            │
│     ├── displayPrice      # 展示价格（格式化后）       │
│     ├── currentStock      # 当前选中 SKU 库存         │
│     ├── allSpecsSelected  # 是否所有规格都已选择       │
│     └── imageList         # 图片列表（SKU 图片优先）   │
│                                                       │
│  4. 用户交互 → API 调用                                │
│     handleAddToCart()                                 │
│     ├── 检查登录态 → 未登录跳 /login                  │
│     ├── 检查规格完整性                                  │
│     └── cartStore.addToCart({ productId, skuId, ... })│
│         → POST /api/cart                              │
│         → fetchCart() 刷新购物车数据                   │
│         → ElMessage.success('已加入购物车')            │
│                                                       │
│  5. 安全防护                                          │
│     商品详情富文本渲染：                                │
│     v-html="sanitizeHtml(product.detail)"             │
│     → DOMPurify 清洗 → 仅允许安全标签/属性              │
└─────────────────────────────────────────────────────┘
```

### 9.3 页面组件设计模式

所有页面组件遵循统一的 Composition API 模式：

```vue
<script setup lang="ts">
// 1. 导入（按规范顺序：Vue 核心 → Vue 生态 → UI 库 → 工具 → 项目内模块 → 组件 → 类型）
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getProducts } from '@/api/modules/product'
import { formatPrice } from '@/utils/format'
import ProductCard from '@/components/common/ProductCard.vue'
import type { ProductVO } from '@/api/types/product'

// 2. 路由/Store/Composable
const route = useRoute()
const router = useRouter()

// 3. 响应式状态
const loading = ref(false)
const data = ref<ProductVO[]>([])

// 4. 计算属性
const isEmpty = computed(() => data.value.length === 0)

// 5. 方法（事件处理 handleXxx，数据获取 fetchXxx）
async function fetchData() { ... }
function handleClick() { ... }

// 6. 生命周期
onMounted(() => fetchData())
</script>

<template>
  <!-- 加载态 → 骨架屏 -->
  <SkeletonLoader v-if="loading" />
  <!-- 空数据态 → 空状态 -->
  <EmptyState v-else-if="isEmpty" />
  <!-- 正常态 → 数据展示 -->
  <div v-else>...</div>
</template>

<style lang="scss" scoped>
/* BEM 命名 */
.page-name { }
.page-name__element { }
.page-name--modifier { }
</style>
```

**三态覆盖原则**：每个数据驱动的页面必须覆盖三种状态：
1. **加载态**（Loading）— 使用 SkeletonLoader 骨架屏，避免页面抖动
2. **空数据态**（Empty）— 使用 EmptyState 友好提示，引导用户操作
3. **正常态**（Normal）— 正确渲染数据

---

## 10. 组件体系

### 10.1 布局组件

```
DefaultLayout（默认布局）
┌──────────────────────────────────────┐
│  AppHeader（全局头部）                │
│  ┌────────────────────────────────┐  │
│  │ Logo | 导航菜单 | SearchBar    │  │
│  │        | 用户菜单（登录/头像）  │  │
│  └────────────────────────────────┘  │
├──────────────────────────────────────┤
│  <router-view />    ← 页面内容       │
│  max-width: 1200px                   │
│  margin: 0 auto                      │
│  自适应 padding                      │
├──────────────────────────────────────┤
│  AppFooter（全局底部）                │
└──────────────────────────────────────┘

UserLayout（用户中心布局）
┌──────────────────────────────────────┐
│  AppHeader                           │
├────────┬─────────────────────────────┤
│ Sidebar│  <router-view />            │
│ 200px  │  个人资料/地址/修改密码      │
│ 菜单   │                             │
│ ────── │                             │
│ 个人资料│                             │
│ 收货地址│                             │
│ 修改密码│                             │
├────────┴─────────────────────────────┤
│  AppFooter                           │
└──────────────────────────────────────┘
```

### 10.2 通用组件清单

| 组件 | 核心功能 | 关键实现细节 |
|------|---------|-------------|
| **AppHeader** | 全局导航 + 搜索 + 用户菜单 | 移动端汉堡菜单、使用 `useUserStore` 判断登录态 |
| **AppFooter** | 页脚信息 | 静态组件 |
| **ProductCard** | 商品卡片展示 | `el-image` 懒加载、价格格式化、点击跳转详情 |
| **SearchBar** | 搜索输入框 | 使用 `useDebounce` 300ms 防抖、回车/点击触发搜索跳转 |
| **SkeletonLoader** | 骨架屏占位 | 三种形态：`card`（商品卡片）/ `list`（列表项）/ `detail`（详情页） |
| **EmptyState** | 空数据占位 | 可自定义 description 文案和插槽内容 |
| **Pagination** | 分页器 | 基于 `el-pagination` 封装，统一 currentPage/pageSize/total 绑定 |
| **ImageCarousel** | 图片轮播 | 缩略图导航、懒加载、支持自定义高度 |

### 10.3 SkeletonLoader 设计

```typescript
// 通过 type prop 控制三种骨架形态：
// 'card'  — 商品卡片骨架（图片区 + 标题行 + 价格行）
// 'list'  — 列表项骨架（小图 + 两行文字 + 操作区）
// 'detail'— 详情骨架（大图 + 多行信息 + 按钮）
// count  prop 控制重复数量（默认 1）
```

---

## 11. Composable 复用层

### 11.1 usePagination

```typescript
// 文件: src/composables/usePagination.ts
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

  function setPageSize(size: number) {
    pageSize.value = size
    currentPage.value = 1       // 改变每页条数时重置到第一页
  }

  function reset() {
    currentPage.value = 1
    total.value = 0
  }

  return { currentPage, pageSize, total, totalPages, goToPage, setPageSize, reset }
}
```

设计要点：改变 `pageSize` 时自动将 `currentPage` 重置为 1，避免越界。

### 11.2 useDebounce

```typescript
// 文件: src/composables/useDebounce.ts
// 提供两种形态：
// 1. 响应式版本：useDebounce(sourceRef, delay) → 返回 debounced Ref
// 2. 函数式版本：debounce(fn, delay) → 返回防抖后的函数

// 响应式版本原理：
// watch(source, (newValue) => {
//   clearTimeout(timer)
//   timer = setTimeout(() => { debounced.value = newValue }, delay)
// })
```

### 11.3 useCountdown

```typescript
// 文件: src/composables/useCountdown.ts
export function useCountdown(totalSeconds: number) {
  const remaining = ref(totalSeconds)

  // 派生：hours / minutes / seconds / formatted("00:30:00") / isExpired
  // start() → setInterval 每秒递减
  // stop()  → clearInterval
  // reset() → stop + 恢复初始值
  // onUnmounted → 自动清理定时器（防止内存泄漏）

  return { remaining, hours, minutes, seconds, formatted, isExpired, start, stop, reset }
}
```

设计要点：`onUnmounted` 中自动调用 `stop()`，确保组件销毁时定时器被清理，避免内存泄漏。

---

## 12. 工具函数层

### 12.1 格式化工具（format.ts）

```
formatPrice(price: number) → string
  输入：129900（分）
  输出：'¥1,299.00'
  实现：price / 100 → toLocaleString('zh-CN', { minimumFractionDigits: 2 })

formatDate(dateStr, format) → string
  输入：'2024-01-15T10:30:00', 'YYYY-MM-DD HH:mm:ss'
  输出：'2024-01-15 10:30:00'
  实现：正则替换模板占位符

maskPhone(phone) → string
  输入：'13812348000'
  输出：'138****8000'
  实现：正则 /(\d{3})\d{4}(\d{4})/ → '$1****$2'
  已脱敏则原样返回

formatNumber(num) → string
  输入：15000
  输出：'1.5万'
  实现：num >= 10000 → (num/10000).toFixed(1) + '万'
```

### 12.2 表单校验工具（validate.ts）

```typescript
// 提供两种形态：
// 1. 纯函数：isValidPhone(phone) / isValidPassword(password) / isValidUsername(username)
// 2. Element Plus 表单规则对象：phoneRule / passwordRule / requiredRule(label)
//
// 规则对象可直接用于 el-form 的 rules prop：
// <el-form :rules="{ phone: [requiredRule('手机号'), phoneRule] }">
```

### 12.3 Storage 封装（storage.ts）

```typescript
// 统一 JSON 序列化/反序列化 + try-catch 容错
const storage = getStorage(window.localStorage)
const session = getStorage(window.sessionStorage)

storage.get<T>(key)   // JSON.parse → 类型安全 | 异常 → null
storage.set<T>(key, value)  // JSON.stringify → setItem | 异常 → console.warn
storage.remove(key)
storage.clear()
```

封装价值：避免每个使用方都写 `JSON.parse(JSON.stringify())` 和 try-catch，统一处理 QuotaExceeded 和隐私模式异常。

### 12.4 安全清洗（sanitize.ts）

```typescript
// 使用 DOMPurify 清洗 HTML，防止 XSS 攻击
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['p', 'br', 'b', 'i', 'u', 'strong', 'em', 'span', 'div',
      'h1'~'h6', 'img', 'a', 'ul', 'ol', 'li', 'table', ...],
    ALLOWED_ATTR: ['src', 'alt', 'href', 'title', 'class', 'style', 'width', 'height'],
  })
}
```

应用场景：商品详情富文本（`product.detail`）、分类图标（`cat.icon`），必须经过 `sanitizeHtml` 清洗后再用 `v-html` 渲染。

### 12.5 业务常量（constants.ts）

```typescript
// 集中管理所有业务常量：

// Token 存储 Key
ACCESS_TOKEN_KEY / REFRESH_TOKEN_KEY

// 订单状态码（与后端保持一致）
ORDER_STATUS: { PENDING_PAYMENT: 1, PENDING_DELIVERY: 2, PENDING_RECEIPT: 3, COMPLETED: 4, CANCELLED: 5 }
ORDER_STATUS_MAP: { 1: '待付款', 2: '待发货', 3: '待收货', 4: '已完成', 5: '已取消' }
ORDER_TABS: [{ label: '全部', value: undefined }, { label: '待付款', value: 1 }, ...]

// 支付方式
PAY_TYPE: { ALIPAY: 1, WECHAT: 2 }
PAY_TYPE_MAP: { 1: '支付宝', 2: '微信支付' }

// 支付状态
PAY_STATUS: { PENDING: 0, SUCCESS: 1, FAILED: 2, REFUNDED: 3 }
PAY_STATUS_MAP: { 0: '待支付', 1: '支付成功', 2: '支付失败', 3: '已退款' }

// 排序选项（用于 el-select 等组件直接绑定）
SORT_OPTIONS: [{ label: '综合', field: '', order: '' }, ...]

// 业务配置
ORDER_TIMEOUT_MS: 30 * 60 * 1000    # 订单超时 30 分钟
SEARCH_DEBOUNCE_MS: 300             # 搜索防抖 300ms
```

---

## 13. 构建与部署

### 13.1 Docker 多阶段构建

```dockerfile
# 文件: Dockerfile

# Stage 1: Build（构建阶段）
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --only=production=false   # 安装所有依赖
COPY . .
RUN npm run build                     # vue-tsc 类型检查 + vite build

# Stage 2: Production（运行阶段）
FROM nginx:1.27-alpine
COPY --from=builder /app/dist /usr/share/nginx/html   # 仅复制构建产物
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

设计优势：
- **构建阶段**包含 Node.js 完整工具链，执行类型检查 + 打包
- **运行阶段**仅包含 Nginx + 静态文件，镜像体积小（Alpine 基础仅 ~15MB）
- 构建依赖（node_modules）不进入最终镜像，安全性更高

### 13.2 Nginx 配置

```nginx
# 文件: nginx.conf

# Gzip 压缩 — 减少传输体积
gzip on;
gzip_types text/plain text/css application/json application/javascript image/svg+xml;
gzip_comp_level 6;

# SPA 路由回退 — 核心配置
location / {
    try_files $uri $uri/ /index.html;
    # 原理：任何非静态文件的路径都返回 index.html
    # 由 Vue Router 接管浏览器端的路由解析
}

# 静态资源强缓存 — 带 hash 的文件名支持永久缓存
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
    expires 30d;
    add_header Cache-Control "public, immutable";
}

# 安全头
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "no-referrer-when-downgrade" always;
```

### 13.3 构建命令链

```
npm run build 执行流程：

1. vue-tsc -b
   └── TypeScript 项目引用模式编译
   └── 检查 src/ 下所有 .ts/.tsx/.vue 文件的类型
   └── 严格模式：strict + noUnusedLocals + noUnusedParameters

2. vite build
   └── Rollup 打包
   └── 代码分割（按路由懒加载拆分 chunk）
   └── CSS 提取（独立 .css 文件）
   └── Gzip 压缩（.gz 文件）
   └── 输出到 dist/ 目录
```

---

## 14. 工程质量保障

### 14.1 代码规范工具链

```
开发时 → 保存即检查
├── ESLint（eslint.config.js — Flat Config）
│   ├── @typescript-eslint 规则（禁止 any 警告、未使用变量报错）
│   ├── eslint-plugin-vue（Vue 3 Essential 规则）
│   ├── no-console: warn（允许 console.warn/error）
│   └── vue/no-v-html: off（项目中 v-html 均经过 DOMPurify 清洗）
│
├── Prettier（.prettierrc）
│   ├── semi: false              # 不使用分号
│   ├── singleQuote: true        # 使用单引号
│   ├── trailingComma: 'all'     # 尾逗号
│   ├── printWidth: 100          # 每行最大 100 字符
│   └── tabWidth: 2              # 2 空格缩进
│
└── TypeScript（tsconfig.app.json）
    ├── strict: true             # 严格模式全开
    ├── noUnusedLocals: true     # 未使用变量报错
    └── noUnusedParameters: true # 未使用参数报错

提交前检查
├── npm run lint        # ESLint 检查 + 自动修复
├── npm run type-check  # TypeScript 类型检查
└── npm run test        # Vitest 单元测试
```

### 14.2 测试策略

```typescript
// 文件: vitest.config.ts
export default defineConfig({
  test: {
    environment: 'jsdom',         // 模拟浏览器 DOM 环境
    globals: true,                // 全局 test/expect 无需导入
    include: ['src/**/*.test.ts'], // 测试文件匹配模式
    coverage: {
      include: ['src/utils/**', 'src/composables/**', 'src/stores/**', 'src/api/**'],
    },
  },
})
```

测试覆盖范围：
- `utils/format.test.ts`：价格/日期/手机号/数字格式化
- `utils/validate.test.ts`：手机号/密码/用户名校验规则
- `utils/spec-parser.test.ts`：JSON 解析 + 异常降级
- `composables/usePagination.test.ts`：分页逻辑（边界条件）
- `composables/useCountdown.test.ts`：倒计时逻辑

### 14.3 错误处理分层架构

```
错误处理三层层级：

第一层：Axios 响应拦截器（api/index.ts）
├── 网络错误 → 自动重试 1 次 → Toast "网络异常"
├── 401 → Token 刷新 → 成功重试 / 失败跳登录
├── 403 → 跳转 /403
├── 5xx → 自动重试 1 次 → Toast "服务器繁忙"
└── 业务错误（code !== 200） → Toast 提示 message

第二层：Vue 全局错误处理器（main.ts）
├── app.config.errorHandler
└── 兜底捕获组件渲染/生命周期/侦听器中的未处理异常
    （排除 API 错误，避免重复提示）

第三层：页面级 try-catch
├── try { await fetchData() } catch { ... }
└── 仅处理特定业务逻辑（如库存不足提示）
    通用错误已由拦截器处理，此处不重复 Toast
```

---

## 附录：关键技术决策总结

| 决策 | 选择 | 核心理由 |
|------|------|---------|
| 前端框架 | Vue 3 + Composition API | 响应式性能、TypeScript 集成、组合式逻辑复用 |
| 构建工具 | Vite | 极速 HMR、ESBuild 预构建、Rollup 生产打包 |
| UI 组件库 | Element Plus | 企业级成熟度、Vue 3 原生支持、组件丰富 |
| 状态管理 | Pinia（Setup Store） | 与 Composition API 风格统一、完整 TS 类型推导 |
| HTTP 客户端 | Axios | 拦截器灵活、请求取消、广泛生态 |
| CSS 方案 | Scoped SCSS + CSS 变量 | 样式隔离 + 主题可配置 |
| 代码检查 | ESLint Flat Config | 新一代配置格式、TypeScript + Vue 一体化 |
| 测试框架 | Vitest | 与 Vite 共享配置、原生 ESM 支持、速度快 |
| 安全防护 | DOMPurify + Token 内存存储 | 防止 XSS + 降低 Token 泄漏风险 |
| 部署方案 | Docker 多阶段 + Nginx | 小体积镜像 + SPA 路由支持 + Gzip 传输压缩 |
