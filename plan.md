# Shop-Online 用户端 — 前端需求分析与技术方案

## 目录

1. [项目概述](#1-项目概述)
2. [需求分析](#2-需求分析)
3. [技术架构](#3-技术架构)
4. [页面与组件设计](#4-页面与组件设计)
5. [路由设计](#5-路由设计)
6. [状态管理设计](#6-状态管理设计)
7. [API 对接设计](#7-api-对接设计)
8. [非功能性设计](#8-非功能性设计)
9. [开发计划](#9-开发计划)
10. [风险与应对](#10-风险与应对)

---

## 1. 项目概述

### 1.1 项目目标

基于 Vue 3 框架构建 B2C 电商网站用户端 SPA（单页应用），为消费者提供商品浏览、搜索、购物车、下单、支付等一站式购物体验。

### 1.2 项目定位

- **类型**: 单页应用（SPA），前后端分离
- **用户群体**: C 端消费者
- **核心价值**: 完整的购物流程闭环，优秀的用户体验
- **编码规范**: 严格遵循本目录下的 [CLAUDE.md](./CLAUDE.md) 前端编码规范

### 1.3 技术选型

| 技术 | 版本 | 用途 | 选型理由 |
|------|------|------|---------|
| Vue | ^3.4 | 前端框架 | 响应式数据、组合式 API、优秀的 DX |
| TypeScript | ^5.4 | 类型系统 | 类型安全、提升代码可维护性 |
| Vite | ^5.2 | 构建工具 | 极速冷启动、HMR 热更新 |
| Element Plus | ^2.7 | UI 组件库 | 成熟稳定、组件丰富、文档完善 |
| Axios | ^1.6 | HTTP 客户端 | 拦截器灵活、请求取消、错误处理 |
| Pinia | ^2.1 | 状态管理 | 官方推荐、类型友好、模块化 |
| Vue Router | ^4.3 | 路由管理 | 官方路由、导航守卫、懒加载 |
| Sass/SCSS | ^1.7 | CSS 预处理 | 变量、混合、嵌套，提升样式开发效率 |
| ECharts | ^5.5 | 数据可视化 | （商品详情页需少量图表时使用） |
| Vee-Validate | ^4.12 | 表单校验 | 声明式校验规则，与 Element Plus 良好配合 |

---

## 2. 需求分析

### 2.1 功能需求全景

基于 [backend.md](../backend.md) 第 2.1 节用户端功能需求，将后端功能映射为前端页面与交互。

#### 2.1.1 用户模块

| 编号 | 功能 | 前端页面 | 核心交互 |
|------|------|---------|---------|
| U-01 | 用户注册 | 注册页 | 表单校验 → 获取验证码 → 提交注册 → 跳转登录 |
| U-02 | 用户登录 | 登录页 | 账号密码登录 → JWT Token 存储 → 跳转首页 |
| U-03 | 第三方登录 | 登录页（扩展） | 微信扫码（P2 优先级延后） |
| U-04 | 个人信息管理 | 个人中心/个人资料 | 头像上传、昵称编辑、表单提交 |
| U-05 | 密码修改/重置 | 修改密码页 | 原密码校验 / 手机验证码验证 → 新密码提交 |
| U-06 | 收货地址管理 | 地址管理页 | 新增/编辑/删除/设为默认，表单 + 列表 |
| U-07 | 用户注销 | 账号设置页 | 二次确认弹窗 → 注销 → 跳转登录（P2 延后） |

#### 2.1.2 商品模块

| 编号 | 功能 | 前端页面 | 核心交互 |
|------|------|---------|---------|
| P-01 | 商品分类展示 | 首页分类导航、分类页 | 多级分类树 → 面包屑导航 → 分类商品列表 |
| P-02 | 商品列表 | 商品列表页 | 分页加载、价格/销量/上架时间排序切换 |
| P-03 | 商品搜索 | 全局搜索栏 + 搜索结果页 | 关键词输入 → 防抖搜索 → 关键词高亮 |
| P-04 | 商品详情 | 商品详情页 | 图片轮播/放大镜、规格选择联动、库存提示 |
| P-05 | 商品评价 | 商品评价列表 | 好评/中评/差评筛选、星级评分展示、晒图查看 |
| P-06 | 商品收藏 | 收藏列表页 | 收藏/取消收藏、列表查看（P2 延后） |
| P-07 | 商品推荐 | 首页推荐区 | 热门推荐/相似推荐卡片展示（P3 延后） |

#### 2.1.3 购物车模块

| 编号 | 功能 | 前端页面 | 核心交互 |
|------|------|---------|---------|
| C-01 | 添加商品到购物车 | 商品详情页 → 购物车 | 规格选择 → 数量选择 → 加入购物车 → 提示反馈 |
| C-02 | 修改购物车商品 | 购物车页 | 数量增减/删除/规格切换 |
| C-03 | 购物车列表 | 购物车页 | 勾选商品、小计金额实时计算 |
| C-04 | 购物车全选/取消 | 购物车页 | 全选复选框 → 批量操作 |
| C-05 | 合并购物车 | 登录后自动触发 | 本地购物车 → 服务端购物车合并弹窗确认（P2） |

#### 2.1.4 订单模块

> **订单状态码（后端定义）**: 1-待付款 / 2-待发货 / 3-待收货 / 4-已完成 / 5-已取消

| 编号 | 功能 | 前端页面 | 核心交互 |
|------|------|---------|---------|
| O-01 | 订单创建 | 确认订单页 | 选择地址 → 确认商品（来自购物车选中项）→ 提交订单 → 跳转支付 |
| O-02 | 订单列表 | 订单列表页 | 状态 Tab 切换：待付款(1)/待发货(2)/待收货(3)/已完成(4)/已取消(5) |
| O-03 | 订单详情 | 订单详情页 | 商品信息 + 金额明细（含优惠金额/运费）+ 物流追踪 + 操作按钮 |
| O-04 | 订单取消 | 订单详情/列表 | 二次确认弹窗 → 取消 → 状态刷新 |
| O-05 | 订单退款/退货 | 订单详情页 | 申请退款/退货 → 填写原因 → 提交申请（P1，管理端处理） |
| O-06 | 确认收货 | 订单详情/列表 | 确认收货按钮 → 二次确认 → 订单完成 |
| O-07 | 订单超时取消 | 订单详情页 | 倒计时显示（30 分钟），超时后状态自动刷新 |

#### 2.1.5 支付模块

> **支付方式（后端定义）**: 1-支付宝 / 2-微信支付
> **支付状态（后端定义）**: 0-待支付 / 1-成功 / 2-失败 / 3-已退款

| 编号 | 功能 | 前端页面 | 核心交互 |
|------|------|---------|---------|
| PAY-01 | 在线支付 | 支付页 | 选择支付方式（1-支付宝/2-微信）→ 提交 payType → 展示二维码（模拟） |
| PAY-02 | 支付结果查询 | 支付页/订单详情 | 轮询 GET `/api/pay/{orderNo}/result` → 支付成功/失败展示 |
| PAY-03 | 支付状态同步 | 订单详情 | 主动刷新支付状态（PayResultVO.status） |

### 2.2 非功能性需求（前端侧）

| 类型 | 指标 |
|------|------|
| 首屏加载 | FCP < 1.5s, LCP < 2s |
| 交互响应 | 页面切换 < 300ms，列表加载骨架屏 |
| 兼容性 | Chrome/Firefox/Safari/Edge 最近 2 个主版本 |
| 响应式 | 桌面端优先，移动端适配商品列表、详情基础浏览 |
| 可访问性 | 语义化 HTML、表单 label 绑定、焦点管理 |
| 质量 | TypeScript 严格模式，ESLint + Prettier，单元测试覆盖率 ≥ 70% |

---

## 3. 技术架构

### 3.1 整体架构图

```
┌──────────────────────────────────────────────────────┐
│                    用户端 SPA (Vue 3)                  │
├──────────────────────────────────────────────────────┤
│  ┌─────────┐ ┌──────────┐ ┌────────┐ ┌───────────┐  │
│  │  路由层   │ │  状态层   │ │  业务层 │ │  工具层    │  │
│  │Vue Router│ │  Pinia   │ │ Composables │  Utils   │  │
│  └────┬─────┘ └────┬─────┘ └────┬───┘ └─────┬─────┘  │
│       │            │           │           │         │
│  ┌────┴────────────┴───────────┴───────────┴──────┐  │
│  │              组件层 (Components)                │  │
│  │  ┌─────────┐ ┌────────┐ ┌────────┐ ┌───────┐  │  │
│  │  │ 布局组件 │ │ 业务组件│ │ 通用组件│ │UI 组件 │  │  │
│  │  └─────────┘ └────────┘ └────────┘ └───────┘  │  │
│  └────────────────────┬────────────────────────────┘  │
│                       │                               │
│  ┌────────────────────┴────────────────────────────┐  │
│  │              HTTP 层 (Axios)                     │  │
│  │  ┌──────────┐ ┌───────────┐ ┌───────────────┐   │  │
│  │  │ 拦截器    │ │ 请求封装   │ │ 错误统一处理   │   │  │
│  │  └──────────┘ └───────────┘ └───────────────┘   │  │
│  └────────────────────┬────────────────────────────┘  │
└───────────────────────┼──────────────────────────────┘
                        │ HTTP /api/*
                ┌───────┴───────┐
                │  Spring Boot  │
                │  API Server   │
                └───────────────┘
```

### 3.2 目录结构

```
frontend/
├── CLAUDE.md                            # 开发规范
├── plan.md                              # 本文件
├── README.md
├── index.html
├── vite.config.ts
├── tsconfig.json
├── .env                                  # 环境变量（通用）
├── .env.development                      # 开发环境
├── .env.production                       # 生产环境
├── .eslintrc.cjs
├── .prettierrc
├── public/
│   └── favicon.ico
└── src/
    ├── App.vue
    ├── main.ts
    ├── style.css                         # 全局样式变量
    │
    ├── api/                              # API 请求层
    │   ├── index.ts                      # Axios 实例 + 拦截器
    │   ├── modules/                      # 按模块拆分
    │   │   ├── user.ts                   # 用户相关 API
    │   │   ├── product.ts                # 商品相关 API
    │   │   ├── cart.ts                   # 购物车相关 API
    │   │   ├── order.ts                  # 订单相关 API
    │   │   └── payment.ts               # 支付相关 API
    │   └── types/                        # API 请求/响应类型
    │       ├── user.ts
    │       ├── product.ts
    │       ├── cart.ts
    │       ├── order.ts
    │       └── payment.ts
    │
    ├── assets/                           # 静态资源
    │   ├── images/
    │   ├── icons/
    │   └── fonts/
    │
    ├── components/                       # 组件
    │   ├── common/                       # 通用业务组件
    │   │   ├── AppHeader.vue             # 全局头部
    │   │   ├── AppFooter.vue             # 全局底部
    │   │   ├── ProductCard.vue           # 商品卡片
    │   │   ├── SearchBar.vue             # 搜索栏
    │   │   ├── SkeletonLoader.vue        # 骨架屏
    │   │   ├── EmptyState.vue            # 空状态
    │   │   ├── ConfirmDialog.vue         # 确认弹窗
    │   │   ├── Pagination.vue            # 分页组件
    │   │   └── ImageCarousel.vue         # 图片轮播
    │   └── layout/                       # 布局组件
    │       ├── DefaultLayout.vue         # 默认布局（Header + 内容 + Footer）
    │       └── UserLayout.vue            # 用户中心布局（侧边栏 + 内容）
    │
    ├── composables/                      # 组合式函数
    │   ├── useAuth.ts                    # 认证逻辑
    │   ├── useCart.ts                    # 购物车逻辑
    │   ├── usePagination.ts             # 分页逻辑
    │   ├── useDebounce.ts               # 防抖
    │   └── useCountdown.ts              # 倒计时
    │
    ├── router/                           # 路由配置
    │   ├── index.ts                      # 路由实例 + 导航守卫
    │   ├── routes.ts                     # 路由表
    │   └── guards.ts                     # 路由守卫（认证、标题等）
    │
    ├── stores/                           # Pinia 状态管理
    │   ├── index.ts                      # Pinia 实例
    │   ├── user.ts                       # 用户状态（登录信息、Token）
    │   ├── cart.ts                       # 购物车状态
    │   └── app.ts                        # 全局状态（加载、分类数据等）
    │
    ├── utils/                            # 工具函数
    │   ├── storage.ts                    # localStorage/sessionStorage 封装
    │   ├── format.ts                     # 格式化（价格、日期、手机号）
    │   ├── validate.ts                   # 表单校验规则
    │   ├── spec-parser.ts                # specInfo JSON 字符串解析（统一 try-catch）
    │   └── constants.ts                  # 常量定义（订单状态码、支付方式等）
    │
    ├── views/                            # 页面视图
    │   ├── home/
    │   │   └── HomePage.vue              # 首页
    │   ├── product/
    │   │   ├── ProductListPage.vue       # 商品列表页
    │   │   ├── ProductDetailPage.vue     # 商品详情页
    │   │   └── SearchResultPage.vue      # 搜索结果页
    │   ├── cart/
    │   │   └── CartPage.vue             # 购物车页
    │   ├── order/
    │   │   ├── CheckoutPage.vue          # 确认订单页
    │   │   ├── OrderListPage.vue         # 订单列表页
    │   │   ├── OrderDetailPage.vue       # 订单详情页
    │   │   └── PaymentPage.vue           # 支付页
    │   ├── user/
    │   │   ├── LoginPage.vue             # 登录页
    │   │   ├── RegisterPage.vue          # 注册页
    │   │   ├── ProfilePage.vue           # 个人资料页
    │   │   ├── AddressPage.vue           # 地址管理页
    │   │   └── ChangePasswordPage.vue    # 修改密码页
    │   └── error/
    │       ├── NotFoundPage.vue          # 404
    │       └── ForbiddenPage.vue         # 403
    │
    └── types/                            # 全局类型定义
        ├── global.d.ts                   # 全局类型声明
        ├── user.ts                       # 用户相关类型
        ├── product.ts                    # 商品相关类型
        └── order.ts                      # 订单相关类型
```

---

## 4. 页面与组件设计

### 4.1 页面树

```
用户端页面（共 15 个页面）
│
├── /                          → 首页 (HomePage)
├── /products?category=:id     → 商品列表页 (ProductListPage)
├── /products/:id              → 商品详情页 (ProductDetailPage)
├── /search?q=:keyword         → 搜索结果页 (SearchResultPage)
├── /cart                      → 购物车页 (CartPage)           [需登录]
├── /checkout                  → 确认订单页 (CheckoutPage)       [需登录]
├── /orders                    → 订单列表页 (OrderListPage)      [需登录]
├── /orders/:id                → 订单详情页 (OrderDetailPage)    [需登录]
├── /pay/:orderNo              → 支付页 (PaymentPage)           [需登录]
│
├── /login                     → 登录页 (LoginPage)
├── /register                  → 注册页 (RegisterPage)
├── /user/profile              → 个人资料页 (ProfilePage)        [需登录]
├── /user/address              → 地址管理页 (AddressPage)        [需登录]
├── /user/change-password      → 修改密码页 (ChangePasswordPage) [需登录]
│
├── /403                       → 禁止访问页
└── /:pathMatch(.*)*           → 404 页面
```

### 4.2 核心页面组件树

#### 4.2.1 首页 (HomePage)

```
HomePage
├── AppHeader (SearchBar, 导航菜单)
├── BannerCarousel (首页轮播图)
├── CategoryNav (分类导航栅格)
├── HotProducts (热门商品区 — ProductCard × N)
├── NewProducts (新品推荐区 — ProductCard × N)
└── AppFooter
```

#### 4.2.2 商品列表页 (ProductListPage)

```
ProductListPage
├── AppHeader (SearchBar)
├── Breadcrumb (分类面包屑)
├── SidebarFilter (分类筛选树)
├── ContentArea
│   ├── SortBar (排序：综合/价格/销量/新品)
│   ├── ProductGrid (ProductCard × N)
│   └── Pagination
└── AppFooter
```

#### 4.2.3 商品详情页 (ProductDetailPage)

> 数据来源：`ProductDetailVO`（含 skus、images、detail 富文本）。注意 `specInfo` 为 JSON 字符串需 `JSON.parse`。

```
ProductDetailPage
├── AppHeader (SearchBar)
├── Breadcrumb
├── ProductInfoSection
│   ├── ImageCarousel (图片轮播 + 放大镜，images: string[])
│   └── ProductMeta
│       ├── ProductName + Subtitle
│       ├── PriceDisplay (price: 最低价格)
│       ├── SpecSelector (规格选择按钮组，来自 skus[].specInfo JSON.parse)
│       ├── QuantityInput (数量选择器，上限=当前 SKU stock)
│       └── ActionButtons (加入购物车 / 立即购买 → POST /api/cart)
├── ProductTabs
│   ├── Tab: 商品详情 (detail: 富文本 HTML，需 DOMPurify 清洗)
│   └── Tab: 商品评价 (GET /api/products/{id}/reviews → ProductReviewVO[])
│       ├── 评价筛选 (rating: 1-5 星)
│       ├── 评价列表 (content + images JSON.parse + createTime)
└── AppFooter
```

#### 4.2.4 购物车页 (CartPage)

> 数据来源：`CartVO`（后端已计算 `totalAmount`、`totalQuantity`、`allSelected`）。
> 修改数量调用 `PUT /api/cart/{skuId}?quantity=N`，全选调用 `PUT /api/cart/select-all`。

```
CartPage
├── AppHeader (SearchBar)
├── CartTable
│   ├── SelectAllCheckbox (绑定 allSelected，调用 selectAll API)
│   ├── CartItem × N (CartItemVO)
│   │   ├── Checkbox (绑定 selected)
│   │   ├── ProductImage + productName + specInfo (JSON.parse)
│   │   ├── PriceDisplay (price)
│   │   ├── QuantityInput (增减，上限=stock，调用 updateQuantity API)
│   │   └── SubTotal (subTotal) + DeleteBtn (调用 removeItem API)
│   └── EmptyCart (items 为空时)
├── CartSummaryBar (底部固定)
│   ├── SelectAllCheckbox
│   ├── TotalAmount (totalAmount，后端计算)
│   ├── TotalQuantity (totalQuantity，后端计算)
│   └── CheckoutButton (跳转 /checkout)
└── AppFooter
```

#### 4.2.5 确认订单页 (CheckoutPage)

> **下单逻辑**: 商品来源于购物车已选中项（CartVO.selected 为 true 的 items），后端自动关联。
> `OrderCreateDTO` 只需传 `addressId`（必填）和 `remark`（选填）。

```
CheckoutPage
├── AppHeader
├── AddressSection
│   ├── SelectedAddress (默认地址展示)
│   ├── AddressList (可选地址列表 → 调用 GET /api/user/address)
│   └── AddAddressButton (新增地址 → POST /api/user/address)
├── OrderItemList (只读，来自购物车选中商品)
│   ├── OrderItem × N (商品信息 + 价格 + 数量)
│   └── RemarkInput (订单备注)
├── OrderSummary
│   ├── TotalAmount (商品总额)
│   ├── FreightAmount (运费)
│   └── PayAmount (实付 = 商品总额 + 运费 - 优惠)
├── SubmitOrderButton (调用 POST /api/orders → 返回订单号 → 跳转支付)
└── AppFooter
```

#### 4.2.6 订单详情页 (OrderDetailPage)

> 数据来源：`OrderDetailVO`，含完整的金额明细和物流信息。

```
OrderDetailPage
├── AppHeader
├── OrderStatusBar (状态进度条：待付款(1)→待发货(2)→待收货(3)→已完成(4))
├── OrderInfo (订单编号 orderNo、创建时间 createTime)
├── AddressInfo (收货人 receiverName、电话 receiverPhone、地址 receiverAddress)
├── OrderItems (商品列表 OrderItemVO[])
│   ├── 商品图片 productImage + 名称 productName + 规格 specInfo
│   ├── 单价 price + 数量 quantity + 小计 totalAmount
├── PriceDetail
│   ├── 商品总额 totalAmount
│   ├── 优惠金额 discountAmount
│   ├── 运费 freightAmount
│   └── 实付金额 payAmount
├── LogisticsTimeline (物流时间线：deliveryCompany + deliveryNo + deliveryTime)
├── PaymentInfo (支付时间 paymentTime、支付方式 payType)
├── RemarkInfo (订单备注 remark)
├── ActionButtons (取消订单 / 去支付 / 确认收货 / 申请退款)
│   └── useCountdown (待付款时显示 30 分钟倒计时)
└── AppFooter
```

### 4.3 通用组件清单

| 组件名 | 路径 | 用途 | 复用页面数 |
|--------|------|------|-----------|
| AppHeader | `components/common/` | 全局头部含搜索栏 | 14 |
| AppFooter | `components/common/` | 全局底部 | 14 |
| ProductCard | `components/common/` | 商品卡片 | 3+ |
| SearchBar | `components/common/` | 搜索输入框 | 2+ |
| SkeletonLoader | `components/common/` | 骨架屏加载 | 10+ |
| EmptyState | `components/common/` | 空数据占位 | 8+ |
| ConfirmDialog | `components/common/` | 二次确认弹窗 | 5+ |
| Pagination | `components/common/` | 分页器 | 4+ |
| ImageCarousel | `components/common/` | 图片轮播 | 1 |
| DefaultLayout | `components/layout/` | 默认布局 | 10+ |
| UserLayout | `components/layout/` | 用户中心布局 | 4 |

---

## 5. 路由设计

### 5.1 路由表

```typescript
// 路由定义（核心结构）

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/home/HomePage.vue'),
    meta: { title: '首页', requiresAuth: false }
  },
  {
    path: '/products',
    name: 'product-list',
    component: () => import('@/views/product/ProductListPage.vue'),
    meta: { title: '商品列表', requiresAuth: false }
  },
  {
    path: '/products/:id',
    name: 'product-detail',
    component: () => import('@/views/product/ProductDetailPage.vue'),
    meta: { title: '商品详情', requiresAuth: false }
  },
  {
    path: '/search',
    name: 'search',
    component: () => import('@/views/product/SearchResultPage.vue'),
    meta: { title: '搜索结果', requiresAuth: false }
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/user/LoginPage.vue'),
    meta: { title: '登录', guest: true }
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/user/RegisterPage.vue'),
    meta: { title: '注册', guest: true }
  },
  {
    path: '/cart',
    name: 'cart',
    component: () => import('@/views/cart/CartPage.vue'),
    meta: { title: '购物车', requiresAuth: true }
  },
  {
    path: '/checkout',
    name: 'checkout',
    component: () => import('@/views/order/CheckoutPage.vue'),
    meta: { title: '确认订单', requiresAuth: true }
  },
  {
    path: '/orders',
    name: 'order-list',
    component: () => import('@/views/order/OrderListPage.vue'),
    meta: { title: '我的订单', requiresAuth: true }
  },
  {
    path: '/orders/:id',
    name: 'order-detail',
    component: () => import('@/views/order/OrderDetailPage.vue'),
    meta: { title: '订单详情', requiresAuth: true }
  },
  {
    path: '/pay/:orderNo',
    name: 'payment',
    component: () => import('@/views/order/PaymentPage.vue'),
    meta: { title: '支付', requiresAuth: true }
  },
  {
    path: '/user',
    component: () => import('@/components/layout/UserLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: 'profile',
        name: 'profile',
        component: () => import('@/views/user/ProfilePage.vue'),
        meta: { title: '个人资料' }
      },
      {
        path: 'address',
        name: 'address',
        component: () => import('@/views/user/AddressPage.vue'),
        meta: { title: '收货地址' }
      },
      {
        path: 'change-password',
        name: 'change-password',
        component: () => import('@/views/user/ChangePasswordPage.vue'),
        meta: { title: '修改密码' }
      }
    ]
  },
  {
    path: '/403',
    name: 'forbidden',
    component: () => import('@/views/error/ForbiddenPage.vue'),
    meta: { title: '禁止访问' }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/error/NotFoundPage.vue'),
    meta: { title: '404' }
  }
]
```

### 5.2 路由守卫设计

```
全局前置守卫 (beforeEach):
  1. 设置页面标题 (document.title = meta.title)
  2. 检查 requiresAuth:
     - 需要登录但未登录 → 跳转 /login?redirect=原路径
  3. 检查 guest (仅游客可访问):
     - 已登录访问登录/注册页 → 跳转首页
  4. 购物车合并检查（从 localStorage 迁移到服务端）
```

---

## 6. 状态管理设计

### 6.1 Store 划分

#### 6.1.1 User Store (`stores/user.ts`)

```typescript
// 对应后端 UserLoginVO + UserProfileVO
interface UserState {
  userId: number | null
  username: string | null
  nickname: string | null
  avatar: string | null
  accessToken: string | null    // 存内存，不持久化到 localStorage
  refreshToken: string | null   // 存 localStorage
  isLoggedIn: boolean           // 计算属性：!!accessToken
}

// 核心 Actions
- login(data: UserLoginDTO)      // POST /api/user/login → 存储 accessToken + refreshToken + 用户信息
- register(data: UserRegisterDTO)// POST /api/user/register → 跳转登录
- logout()                       // 清除 Token + 用户信息 + 跳转登录
- fetchProfile()                 // GET /api/user/profile → 更新用户信息
- refreshToken()                 // POST /api/user/refresh → 更新 accessToken + refreshToken
```

#### 6.1.2 Cart Store (`stores/cart.ts`)

> **说明**: 购物车数据以服务端为准。后端 `CartVO` 已计算好 `totalAmount`、`totalQuantity`、`allSelected`，前端 Store 直接映射，无需本地重复计算。

```typescript
// 对应后端 CartVO
interface CartState {
  items: CartItemVO[]            // 购物车商品列表
  totalAmount: number            // 选中商品总金额（后端计算）
  totalQuantity: number          // 选中商品总数量（后端计算）
  allSelected: boolean           // 是否全选（后端计算）
}

// CartItemVO 对应字段（后端返回）
// - productId, skuId: number
// - productName, productImage, specInfo: string
// - price, subTotal: number
// - quantity, stock: number
// - selected: boolean

// 核心 Actions
- fetchCart()                    // GET /api/cart → 返回 CartVO，直接替换 state
- addToCart(data: CartItemDTO)   // POST /api/cart（需传 productId, skuId, quantity, selected）
- updateQuantity(skuId, quantity)// PUT /api/cart/{skuId}?quantity=N（query 参数，非 body）
- removeItem(skuId)              // DELETE /api/cart/{skuId}
- selectAll(selected: boolean)   // PUT /api/cart/select-all（body: { selected }）
- mergeCart()                    // 登录后合并本地购物车（P2）
```

#### 6.1.3 App Store (`stores/app.ts`)

```typescript
interface AppState {
  categories: Category[]         // 商品分类树（全局缓存）
  loading: boolean               // 全局加载状态
  searchKeyword: string          // 当前搜索关键词
}

// 核心 Actions
- fetchCategories()              // 获取分类数据
```

### 6.2 状态持久化

| Store | 持久化策略 |
|-------|-----------|
| User Store | accessToken 存 Pinia 内存；refreshToken + userId 存 localStorage；用户信息通过 Token 重新获取 |
| Cart Store | 已登录：API 同步（GET/POST/PUT/DELETE /api/cart）；未登录：localStorage 持久化（P2） |
| App Store | 分类数据缓存到 Pinia + sessionStorage，会话级有效 |

---

## 7. API 对接设计

### 7.1 Axios 实例配置

```typescript
// api/index.ts

// 请求拦截器
- 自动附加 Authorization: Bearer <accessToken>（从 User Store 读取）
- 请求超时 15s
- Content-Type: application/json

// 响应拦截器
- 统一解包 Result<T>：
  - code === 200 → 返回 response.data.data（即 T）
  - code !== 200 → 抛出错误（含 message 用于 Toast）
- HTTP 401 → 调用 POST /api/user/refresh → 成功则更新 token 并重试原请求
  → 失败则清除登录态并跳转 /login?redirect=原路径
- HTTP 403 → 跳 /403
- 其他 HTTP 错误 → 统一 Toast 提示
- 网络错误 → "网络异常，请稍后重试"
```

### 7.2 API 模块与后端接口映射

#### 用户模块 (`api/modules/user.ts`) — 前缀 `/api/user`

| 前端方法 | Method | URL | 请求参数 | 响应类型 | 说明 |
|---------|--------|-----|---------|---------|------|
| register(data) | POST | `/api/user/register` | `UserRegisterDTO` (body) | `Result<void>` | 用户注册（username + password + phone） |
| login(data) | POST | `/api/user/login` | `UserLoginDTO` (body) | `Result<UserLoginVO>` | 用户登录，返回 accessToken + refreshToken |
| refreshToken(data) | POST | `/api/user/refresh` | `RefreshTokenDTO` (body) | `Result<UserLoginVO>` | 刷新 Token |
| getProfile() | GET | `/api/user/profile` | — | `Result<UserProfileVO>` | 获取个人信息 |
| updateProfile(data) | PUT | `/api/user/profile` | `UserUpdateDTO` (body) | `Result<void>` | 修改个人信息（昵称/头像/性别） |
| updatePassword(data) | PUT | `/api/user/password` | `PasswordUpdateDTO` (body) | `Result<void>` | 修改密码（oldPassword + newPassword） |
| getAddresses() | GET | `/api/user/address` | — | `Result<UserAddressVO[]>` | 收货地址列表 |
| addAddress(data) | POST | `/api/user/address` | `UserAddressDTO` (body) | `Result<number>` | 新增地址，返回地址 ID |
| updateAddress(id, data) | PUT | `/api/user/address/{id}` | `UserAddressDTO` (body) | `Result<void>` | 修改地址 |
| deleteAddress(id) | DELETE | `/api/user/address/{id}` | — | `Result<void>` | 删除地址 |

#### 商品模块 (`api/modules/product.ts`) — 前缀 `/api`

| 前端方法 | Method | URL | 请求参数 | 响应类型 | 说明 |
|---------|--------|-----|---------|---------|------|
| getCategories() | GET | `/api/categories` | — | `Result<CategoryVO[]>` | 分类树（嵌套 children） |
| getProducts(params) | GET | `/api/products` | `ProductQueryDTO` (query) | `Result<PageResult<ProductVO>>` | 商品列表（分页+分类筛选+排序） |
| getProductDetail(id) | GET | `/api/products/{id}` | — | `Result<ProductDetailVO>` | 商品详情（含 SKU + 图片 + 富文本） |
| searchProducts(params) | GET | `/api/products/search` | `ProductSearchDTO` (query) | `Result<PageResult<ProductVO>>` | 关键词搜索（keyword 必填） |
| getProductReviews(id) | GET | `/api/products/{id}/reviews` | — | `Result<ProductReviewVO[]>` | 商品评价列表（rating 1-5） |

#### 购物车模块 (`api/modules/cart.ts`) — 前缀 `/api/cart`

| 前端方法 | Method | URL | 请求参数 | 响应类型 | 说明 |
|---------|--------|-----|---------|---------|------|
| getCart() | GET | `/api/cart` | — | `Result<CartVO>` | 购物车列表（含 totalAmount/totalQuantity/allSelected） |
| addToCart(data) | POST | `/api/cart` | `CartItemDTO` (body) | `Result<void>` | 添加商品（需传 productId + skuId + quantity + selected） |
| updateQuantity(skuId, quantity) | PUT | `/api/cart/{skuId}` | `quantity` (query，非 body) | `Result<void>` | 修改数量 |
| removeItem(skuId) | DELETE | `/api/cart/{skuId}` | — | `Result<void>` | 删除商品 |
| selectAll(selected) | PUT | `/api/cart/select-all` | `CartSelectAllDTO` (body) | `Result<void>` | 全选/取消全选 |

#### 订单模块 (`api/modules/order.ts`) — 前缀 `/api/orders`

| 前端方法 | Method | URL | 请求参数 | 响应类型 | 说明 |
|---------|--------|-----|---------|---------|------|
| createOrder(data) | POST | `/api/orders` | `OrderCreateDTO` (body) | `Result<string>` | 创建订单（传 addressId + remark），返回订单号 |
| getOrders(params) | GET | `/api/orders` | `OrderQueryDTO` (query) | `Result<PageResult<OrderVO>>` | 订单列表（按 status 筛选：1-5） |
| getOrderDetail(id) | GET | `/api/orders/{id}` | — | `Result<OrderDetailVO>` | 订单详情（含商品明细/地址/物流/金额） |
| cancelOrder(id) | PUT | `/api/orders/{id}/cancel` | — | `Result<void>` | 取消订单 |
| confirmReceive(id) | PUT | `/api/orders/{id}/confirm` | — | `Result<void>` | 确认收货 |

#### 支付模块 (`api/modules/payment.ts`) — 前缀 `/api/pay`

| 前端方法 | Method | URL | 请求参数 | 响应类型 | 说明 |
|---------|--------|-----|---------|---------|------|
| pay(orderNo, payType) | POST | `/api/pay/{orderNo}` | `PayRequestDTO` (body) | `Result<PayResultVO>` | 发起支付（payType: 1-支付宝 2-微信） |
| getPayResult(orderNo) | GET | `/api/pay/{orderNo}/result` | — | `Result<PayResultVO>` | 查询支付结果（status: 0-待支付 1-成功 2-失败 3-已退款） |

### 7.3 核心请求/响应类型定义（与后端对齐）

> **重要**: 以下类型定义直接映射后端 Swagger Schema，前端 `api/types/` 中的类型必须一一对应。

#### 通用包装类型

```typescript
// 后端统一返回结构 Result<T>
interface Result<T> {
  code: number        // 状态码，200 表示成功
  message: string     // 提示信息
  data: T             // 响应数据（泛型）
  timestamp: number   // 时间戳
  success: boolean    // 是否成功
}

// 后端分页结构 PageResult<T>
interface PageResult<T> {
  total: number       // 总记录数
  pageNum: number     // 当前页码
  pageSize: number    // 每页条数
  records: T[]        // 数据列表
}
```

#### 用户模块类型

```typescript
// --- 请求 DTO ---
interface UserRegisterDTO {
  username: string      // 3-20 字符
  password: string      // 6-32 字符
  phone: string         // 手机号，正则 ^1[3-9]\d{9}$
}

interface UserLoginDTO {
  username: string      // 用户名/手机号
  password: string
}

interface RefreshTokenDTO {
  refreshToken: string
}

interface UserUpdateDTO {
  nickname?: string     // 昵称，最长 32
  avatar?: string       // 头像 URL
  gender?: number       // 0-未知 1-男 2-女
}

interface PasswordUpdateDTO {
  oldPassword: string
  newPassword: string   // 6-32 字符
}

interface UserAddressDTO {
  receiverName: string
  receiverPhone: string   // ^1[3-9]\d{9}$
  province: string
  city: string
  district: string
  detailAddress: string
  isDefault?: number      // 0/1
}

// --- 响应 VO ---
interface UserLoginVO {
  userId: number
  username: string
  nickname: string
  avatar: string
  accessToken: string
  refreshToken: string
}

interface UserProfileVO {
  id: number
  username: string
  nickname: string
  phone: string           // 脱敏，如 138****8000
  avatar: string
  gender: number          // 0-未知 1-男 2-女
  lastLoginTime: string   // date-time
  createTime: string      // date-time
}

interface UserAddressVO {
  id: number
  receiverName: string
  receiverPhone: string   // 脱敏
  province: string
  city: string
  district: string
  detailAddress: string
  isDefault: number
  createTime: string
}
```

#### 商品模块类型

```typescript
// --- 请求 DTO ---
interface ProductQueryDTO {
  pageNum?: number        // 页码，默认 1，最小 1
  pageSize?: number       // 每页条数，默认 20，最大 100
  categoryId?: number     // 分类 ID
  sortField?: string      // 排序字段: price/sales/time
  sortOrder?: string      // 排序方式: asc/desc
  status?: number         // 状态: 0-下架 1-上架（前端通常传 1）
}

interface ProductSearchDTO {
  pageNum?: number
  pageSize?: number
  keyword: string         // 搜索关键词（必填）
}

// --- 响应 VO ---
interface CategoryVO {
  id: number
  parentId: number
  name: string
  icon: string
  sortOrder: number
  children: CategoryVO[]  // 递归嵌套子分类
}

interface ProductVO {     // 商品列表项（字段较少）
  id: number
  categoryId: number
  name: string
  subtitle: string
  mainImage: string
  price: number           // 最低价格
  sales: number
  status: number          // 0-下架 1-上架
}

interface ProductDetailVO { // 商品详情（字段完整）
  id: number
  categoryId: number
  name: string
  subtitle: string
  mainImage: string
  detail: string          // 商品详情（富文本 HTML）
  price: number           // 最低价格
  sales: number
  status: number
  skus: ProductSkuVO[]
  images: string[]        // 图片 URL 数组
}

interface ProductSkuVO {
  id: number
  skuCode: string
  specInfo: string        // ⚠️ JSON 字符串，如 '{"颜色":"红色","容量":"256G"}'，需前端 JSON.parse
  price: number
  stock: number
  image: string
}

interface ProductReviewVO {
  id: number
  userId: number
  rating: number          // 1-5 星
  content: string
  images: string          // ⚠️ JSON 字符串（图片数组）
  createTime: string
}
```

#### 购物车模块类型

```typescript
// --- 请求 DTO ---
interface CartItemDTO {
  productId: number
  skuId: number
  quantity?: number       // 数量，默认 1，最小 1
  selected?: boolean      // 是否选中
}

interface CartSelectAllDTO {
  selected: boolean       // 是否全选
}

// --- 响应 VO ---
interface CartItemVO {
  productId: number
  skuId: number
  productName: string
  productImage: string
  specInfo: string        // ⚠️ JSON 字符串
  price: number           // 单价
  quantity: number
  subTotal: number        // 小计金额
  selected: boolean
  stock: number           // 库存数量
}

interface CartVO {
  items: CartItemVO[]
  totalAmount: number     // 选中商品总金额（后端已计算）
  totalQuantity: number   // 选中商品总数量（后端已计算）
  allSelected: boolean    // 是否全选（后端已计算）
}
```

#### 订单模块类型

```typescript
// 订单状态: 1-待付款 2-待发货 3-待收货 4-已完成 5-已取消

// --- 请求 DTO ---
interface OrderCreateDTO {
  addressId: number       // 收货地址 ID（必填）
  remark?: string         // 订单备注
}

interface OrderQueryDTO {
  pageNum?: number
  pageSize?: number
  status?: number         // 1-待付款 2-待发货 3-待收货 4-已完成 5-已取消
}

// --- 响应 VO ---
interface OrderVO {       // 订单列表项（字段精简）
  id: number
  orderNo: string
  status: number          // 1-5
  statusDesc: string      // 状态描述文案，如 "待付款"
  payAmount: number
  payType: number
  createTime: string
}

interface OrderDetailVO { // 订单详情（字段完整）
  id: number
  orderNo: string
  status: number
  statusDesc: string
  totalAmount: number     // 商品总金额
  discountAmount: number  // 优惠金额
  freightAmount: number   // 运费
  payAmount: number       // 实付金额
  payType: number         // 1-支付宝 2-微信
  receiverName: string
  receiverPhone: string
  receiverAddress: string // 拼接好的完整地址
  deliveryCompany: string // 快递公司
  deliveryNo: string      // 快递单号
  deliveryTime: string
  paymentTime: string     // 支付时间
  createTime: string
  remark: string
  items: OrderItemVO[]
}

interface OrderItemVO {
  productId: number
  skuId: number
  productName: string
  productImage: string
  specInfo: string        // ⚠️ JSON 字符串
  price: number           // 单价
  quantity: number
  totalAmount: number     // 小计
}
```

#### 支付模块类型

```typescript
// 支付方式: 1-支付宝 2-微信支付
// 支付状态: 0-待支付 1-成功 2-失败 3-已退款

// --- 请求 DTO ---
interface PayRequestDTO {
  payType: number         // 1-支付宝 2-微信
}

// --- 响应 VO ---
interface PayResultVO {
  payNo: string           // 支付流水号
  orderNo: string         // 订单编号
  payAmount: number       // 支付金额
  status: number          // 0-待支付 1-成功 2-失败 3-已退款
  payTime: string         // 支付时间 (date-time)
}
```

### 7.4 Token 刷新机制

```
Token 生命周期管理:

1. Access Token 有效期由服务端控制，存内存（Pinia Store）
2. Refresh Token 存 localStorage
3. 登录成功 → 存储 accessToken（内存） + refreshToken（localStorage）
4. 请求拦截器自动附加 Authorization: Bearer <accessToken>
5. 响应拦截器收到 401 时：
   → 调用 POST /api/user/refresh（body: { refreshToken }）
   → 成功 → 更新 accessToken + refreshToken → 重试原请求
   → 失败 → 清除登录态 → 跳转登录页
6. RefreshTokenDTO: { refreshToken: string }
   返回 Result<UserLoginVO>（与登录接口返回结构相同）
```

### 7.5 关键注意事项（基于实际 API）

| 注意事项 | 说明 |
|---------|------|
| **specInfo 为 JSON 字符串** | 后端 `ProductSkuVO.specInfo`、`CartItemVO.specInfo`、`OrderItemVO.specInfo` 均为 JSON 字符串（如 `'{"颜色":"红色","容量":"256G"}'`），前端使用时需 `JSON.parse()` |
| **评价图片为 JSON 字符串** | `ProductReviewVO.images` 为 JSON 字符串数组，需解析 |
| **购物车修改数量传 query** | `PUT /api/cart/{skuId}?quantity=N`，参数在 URL query 上，不在 body |
| **创建订单只需 addressId** | `OrderCreateDTO` 仅需 `addressId`（必填）和 `remark`（选填），商品来源为购物车已选中项 |
| **订单列表 status 为数字** | 订单状态码：1-待付款 2-待发货 3-待收货 4-已完成 5-已取消 |
| **支付需传 payType** | `POST /api/pay/{orderNo}` 的 body 为 `{ payType: 1 | 2 }` |
| **修改密码用 PUT** | `PUT /api/user/password`，非 POST |
| **CartVO 后端已聚合** | 购物车返回已含 `totalAmount`、`totalQuantity`、`allSelected`，前端无需本地计算 |
| **手机号脱敏** | `UserProfileVO.phone` 和 `UserAddressVO.receiverPhone` 返回已脱敏（如 `138****8000`） |
| **分页参数范围** | pageNum ≥ 1，pageSize 1-100 |

---

## 8. 非功能性设计

### 8.1 性能优化策略

| 策略 | 实现方式 |
|------|---------|
| 路由懒加载 | `() => import(...)` 动态导入，按页面拆分 chunk |
| 组件异步加载 | `defineAsyncComponent` 延迟加载非首屏组件 |
| 图片懒加载 | `<img loading="lazy">` + Element Plus Image 懒加载 |
| 虚拟列表 | 商品列表数量 > 200 时使用 `vue-virtual-scroller` |
| 请求防抖/节流 | 搜索输入防抖 300ms，滚动加载节流 200ms |
| 分类数据缓存 | Pinia + sessionStorage 缓存分类树 |
| CDN 加速 | 生产环境 Element Plus/Vue 等通过 CDN 引入（可选） |

### 8.2 错误处理策略

| 场景 | 处理方式 |
|------|---------|
| 网络断开 | 全局网络状态监听 + 断网提示条 |
| 接口超时 | 超时 15s + Toast 提示 + 重试按钮（关键接口） |
| 401 未授权 | Token 刷新 → 失败跳登录 |
| 403 禁止访问 | 跳转 403 页面 |
| 500 服务器错误 | Toast "服务器繁忙，请稍后再试" |
| 表单校验失败 | 字段级错误提示（Element Plus Form） |
| 图片加载失败 | 占位图 fallback |
| 空数据 | EmptyState 组件统一展示 |

### 8.3 安全措施

| 措施 | 实现 |
|------|------|
| XSS 防护 | Vue 默认转义 `{{ }}`，富文本使用 DOMPurify 清洗 |
| CSRF 防护 | Axios 统一携带 CSRF Token Header（如需） |
| Token 安全 | Access Token 存内存（非 localStorage），Refresh Token 存 localStorage |
| 路由守卫 | 前端路由级权限控制（`meta.requiresAuth`） |
| 敏感数据 | 不在 URL 中传递敏感参数（密码等） |
| 依赖安全 | 定期 `npm audit`，锁定依赖版本 |

### 8.4 响应式适配

| 断点 | 适配策略 |
|------|---------|
| ≥ 1200px（桌面端） | 完整布局，多列商品栅格 |
| 768px ~ 1199px（平板） | 商品列表 3 列 → 2 列，侧边栏折叠 |
| < 768px（手机端） | 单列布局，底部导航栏，精简头部 |

---

## 9. 开发计划

### 9.1 开发阶段总览

```
Phase 1 (2天)      Phase 2 (4天)       Phase 3 (4天)      Phase 4 (3天)      Phase 5 (2天)
  项目初始化          核心页面             交易流程            用户中心            优化上线
┌─────────────┐   ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ 项目脚手架    │   │ 首页        │    │ 购物车页     │    │ 登录注册     │    │ 性能优化    │
│ 公共组件      │──▶│ 商品列表     │───▶│ 确认订单     │───▶│ 个人中心     │───▶│ 兼容性测试  │
│ 基础设施      │   │ 商品详情     │    │ 订单模块     │    │ 地址管理     │    │ 部署上线    │
└─────────────┘   └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
```

### 9.2 Phase 1: 项目初始化 (2 天)

**目标**: 搭建项目骨架，完成基础设施和公共组件。

| # | 任务 | 产出 | 预计时间 |
|---|------|------|---------|
| 1.1 | Vite + Vue 3 + TS 项目创建 | 项目脚手架，基础配置 | 1h |
| 1.2 | Element Plus 按需引入 | 组件库配置完成 | 0.5h |
| 1.3 | ESLint + Prettier 配置 | 代码规范工具链 | 1h |
| 1.4 | Axios 实例 + 拦截器 | `api/index.ts` | 1h |
| 1.5 | Vue Router 配置 + 路由守卫 | 路由框架 | 1h |
| 1.6 | Pinia 初始化 + 基础 Store | 状态管理框架 | 1h |
| 1.7 | 全局样式变量 (SCSS) | Element Plus 主题变量覆盖 | 1h |
| 1.8 | API 类型定义 | `api/types/*.ts` | 1h |
| 1.9 | 通用组件: AppHeader / AppFooter | 全局头部 + 底部 | 1.5h |
| 1.10 | 通用组件: ProductCard / EmptyState / SkeletonLoader | 3 个通用组件 | 2h |
| 1.11 | 布局组件: DefaultLayout / UserLayout | 布局组件 | 1h |
| 1.12 | 错误页面: 404 / 403 | 错误页面 | 0.5h |
| 1.13 | 环境变量配置 (.env*) | dev/prod 环境变量 | 0.5h |

**检验标准**:
- 项目 `npm run dev` 正常启动
- 路由跳转正常，导航守卫生效
- Axios 拦截器正确处理 Token 和错误
- 通用组件在 Storybook/页面中可预览
- ESLint/Prettier 无报错

---

### 9.3 Phase 2: 核心页面 (4 天)

**目标**: 完成商品展示相关页面（非登录态可访问页面）。

#### 2.1 首页 (1 天)

| # | 任务 | 产出 |
|---|------|------|
| 2.1.1 | 轮播图 Banner 组件 | 自动播放、手动切换 |
| 2.1.2 | 分类导航区域 | 分类栅格展示 |
| 2.1.3 | 热门推荐/新品推荐区 | ProductCard 列表 |
| 2.1.4 | 首页数据对接 | 调用分类 + 商品接口 |

#### 2.2 商品列表页 (1.5 天)

| # | 任务 | 产出 |
|---|------|------|
| 2.2.1 | 分类筛选侧边栏 | 分类树展示 + 选中高亮 |
| 2.2.2 | 排序栏（价格/销量/新品） | 排序切换 + 箭头指示 |
| 2.2.3 | 商品栅格 + 分页 | ProductCard 列表 + Pagination |
| 2.2.4 | 面包屑导航 | 动态面包屑 |
| 2.2.5 | 数据对接 | 分类接口 + 商品列表分页接口 |

#### 2.3 商品详情页 (1 天)

| # | 任务 | 产出 |
|---|------|------|
| 2.3.1 | 图片轮播组件 (ImageCarousel) | 缩略图导航 + 主图切换 |
| 2.3.2 | 商品信息展示（名称/价格/销量） | 信息展示区 |
| 2.3.3 | 规格选择联动 | 规格按钮组 + 库存提示 |
| 2.3.4 | 数量选择器 | 增减按钮（上限=库存） |
| 2.3.5 | 商品详情 Tab (详情/评价) | 富文本渲染 + 评价列表 |
| 2.3.6 | 加入购物车 / 立即购买 | 按钮 + 未登录跳转 |
| 2.3.7 | 数据对接 | 商品详情接口 |

#### 2.4 搜索功能 (0.5 天)

| # | 任务 | 产出 |
|---|------|------|
| 2.4.1 | SearchBar 搜索组件 | 输入防抖 300ms |
| 2.4.2 | 搜索结果页 | 关键词高亮 + 商品列表 |
| 2.4.3 | 数据对接 | 商品搜索接口 |

**检验标准**:
- 首页正确展示分类和推荐商品
- 商品列表支持分类筛选 + 排序 + 分页
- 商品详情页图片轮播、规格选择正常
- 搜索功能可用，关键词高亮
- 所有接口数据正确渲染

---

### 9.4 Phase 3: 交易流程 (4 天)

**目标**: 完成购物车 → 下单 → 支付 → 订单管理完整闭环。

#### 3.1 购物车页 (1.5 天)

| # | 任务 | 产出 |
|---|------|------|
| 3.1.1 | Cart Store 实现 | Pinia 购物车状态（直接映射 CartVO，后端已聚合金额） |
| 3.1.2 | 购物车列表 | 全选/单选（调用 selectAll API）+ 商品信息 + 数量修改（query 参数） |
| 3.1.3 | 金额展示 | 直接使用 CartVO.totalAmount / totalQuantity（后端计算） |
| 3.1.4 | 购物车操作（删/改/选） | 完整 CRUD 交互（PUT /api/cart/{skuId}?quantity=N） |
| 3.1.5 | 空购物车状态 | EmptyState 组件（items 为空时） |
| 3.1.6 | 数据对接 | 购物车全套 API（含 select-all 端点） |
| 3.1.7 | 未登录购物车合并逻辑 | localStorage 合并到 API（P2） |

#### 3.2 确认订单页 (1 天)

| # | 任务 | 产出 |
|---|------|------|
| 3.2.1 | 地址选择区域 | 默认地址 + 地址列表 + 新增（对接地址 CRUD API） |
| 3.2.2 | 订单商品清单（只读） | 展示购物车选中商品（CartItemVO[]） |
| 3.2.3 | 订单金额汇总 | 商品总额 + 运费 + 优惠 + 实付 |
| 3.2.4 | 提交订单 | 传 addressId + remark → POST /api/orders → 返回订单号 |
| 3.2.5 | 数据对接 | 地址 API + 创建订单 API（OrderCreateDTO 只需 addressId） |

#### 3.3 支付页 (0.5 天)

| # | 任务 | 产出 |
|---|------|------|
| 3.3.1 | 支付方式选择 | 支付宝(1) / 微信支付(2)，传 PayRequestDTO.payType |
| 3.3.2 | 支付二维码展示（模拟） | 二维码 + 支付状态提示 |
| 3.3.3 | 支付结果轮询 | 轮询 GET /api/pay/{orderNo}/result → PayResultVO |
| 3.3.4 | 支付结果页 | 成功(status=1)/失败(status=2)展示 + 跳转订单详情 |
| 3.3.5 | 数据对接 | 支付发起 + 支付结果查询 API |

#### 3.4 订单模块 (1 天)

| # | 任务 | 产出 |
|---|------|------|
| 3.4.1 | 订单列表页 | 状态 Tab + 分页列表 |
| 3.4.2 | 订单详情页 | 状态进度条 + 商品 + 物流时间线 |
| 3.4.3 | 订单操作（取消/收货/退款） | 操作按钮 + 二次确认 |
| 3.4.4 | 倒计时组件 (useCountdown) | 待付款 30 分钟倒计时 |
| 3.4.5 | 数据对接 | 订单全套 API |

**检验标准**:
- 商品详情页 → 加购物车 → 购物车页 → 确认订单 → 支付 → 订单列表，全流程跑通
- 购物车选中/数量修改/删除正常，金额计算正确
- 订单状态流转正确
- 支付轮询正常，超时自动取消倒计时显示
- 未登录加购 → 登录后购物车合并

---

### 9.5 Phase 4: 用户中心 (3 天)

**目标**: 完成登录注册、个人中心、地址管理。

#### 4.1 登录注册 (1 天)

| # | 任务 | 产出 |
|---|------|------|
| 4.1.1 | 登录页（账号密码） | 表单 + 校验 + Token 存储 |
| 4.1.2 | 注册页 | 表单 + 验证码 + 注册 |
| 4.1.3 | User Store 完善 | Token 刷新、登录态管理 |
| 4.1.4 | 路由守卫完善 | 登录/未登录页面拦截 |
| 4.1.5 | 数据对接 | 登录 + 注册 API |

#### 4.2 个人中心 (1 天)

| # | 任务 | 产出 |
|---|------|------|
| 4.2.1 | UserLayout 布局 | 侧边栏菜单 + 内容区 |
| 4.2.2 | 个人资料页 | 头像上传 + 信息编辑 |
| 4.2.3 | 修改密码页 | 原密码 + 新密码表单 |

#### 4.3 地址管理 (1 天)

| # | 任务 | 产出 |
|---|------|------|
| 4.3.1 | 地址列表 | 地址卡片列表 + 默认标识 |
| 4.3.2 | 地址新增/编辑表单 | 省市区级联 + 详细地址 |
| 4.3.3 | 地址删除 + 设为默认 | 操作按钮 + 确认弹窗 |
| 4.3.4 | 数据对接 | 地址全套 API |

**检验标准**:
- 注册 → 登录 → 自动跳转来源页面
- Token 过期后自动刷新
- 个人资料编辑/头像上传可用
- 地址增删改查完整
- 未登录访问需登录页面 → 跳转登录 → 登录后回跳

---

### 9.6 Phase 5: 优化与上线 (2 天)

**目标**: 性能优化、兼容性测试、部署上线。

| # | 任务 | 产出 |
|---|------|------|
| 5.1 | 首屏性能优化 | 路由懒加载、图片懒加载、组件异步加载 |
| 5.2 | 骨架屏完善 | 所有列表页骨架屏 |
| 5.3 | 错误处理完善 | 全局错误捕获、接口重试机制 |
| 5.4 | 移动端适配 | 响应式布局调整 |
| 5.5 | 兼容性测试 | Chrome / Firefox / Safari / Edge |
| 5.6 | ESLint + TS 严格检查 | 零 Error + 零 Warning |
| 5.7 | 单元测试（关键模块） | 工具函数 + Store + API 层测试 |
| 5.8 | 构建优化 | chunk 拆分、CSS 提取、gzip 压缩 |
| 5.9 | README 编写 | 项目说明、启动方式、构建部署文档 |
| 5.10 | Nginx 配置 + Docker 部署 | 生产环境部署配置 |

**检验标准**:
- Lighthouse Performance ≥ 80
- FCP < 1.5s, LCP < 2s
- 4 种浏览器核心流程通过
- TypeScript 严格模式无报错
- `npm run build` 无错误
- Docker 部署后正常访问

---

## 10. 风险与应对

| 风险 | 影响 | 概率 | 应对措施 |
|------|------|------|---------|
| 后端接口延迟交付 | 高 | 中 | 前端 Mock 数据先行开发，接口就绪后切换 |
| Element Plus 版本兼容 | 中 | 低 | 锁定主版本号，升级前阅读 Changelog |
| 购物车数据一致性问题 | 高 | 中 | 关键操作后重新拉取购物车数据（GET /api/cart），以服务端为准 |
| Token 刷新失败用户体验差 | 中 | 低 | 响应拦截器无感刷新，仅 refresh 接口也失败时才跳登录 |
| 移动端适配工作量超预期 | 低 | 中 | 桌面端优先交付，移动端按需迭代 |
| 首屏加载性能不达标 | 中 | 中 | 路由懒加载 + chunk 拆分 + CDN 兜底方案 |
| `specInfo` JSON 解析异常 | 中 | 中 | 封装 `parseSpecInfo` 工具函数，统一 try-catch + 降级展示原始字符串 |
| 购物车金额计算偏差 | 中 | 低 | 前端直接使用 CartVO 后端聚合值（totalAmount/totalQuantity/allSelected），不自行计算 |

---

## 附录

### A. 开发环境要求

| 工具 | 版本 |
|------|------|
| Node.js | 18+ |
| npm / pnpm | npm 10+ / pnpm 9+ |
| VS Code | 最新版 |
| VS Code 插件 | Vue - Official, TypeScript, ESLint, Prettier, EditorConfig |

### B. Mock 数据方案

在等待后端接口就绪期间，使用 [MSW (Mock Service Worker)](https://mswjs.io/) 拦截请求返回 Mock 数据：

```
src/mocks/
├── browser.ts           # MSW 浏览器端配置
├── handlers/
│   ├── user.ts          # 用户接口 mock（含 /register, /login, /refresh, /profile, /password, /address）
│   ├── product.ts       # 商品接口 mock（含 /products, /products/:id, /products/search, /products/:id/reviews）
│   ├── cart.ts          # 购物车接口 mock（含 /cart, /cart/:skuId, /cart/select-all）
│   ├── order.ts         # 订单接口 mock（含 /orders, /orders/:id, /orders/:id/cancel, /orders/:id/confirm）
│   └── payment.ts       # 支付接口 mock（含 /pay/:orderNo, /pay/:orderNo/result）
└── data/
    ├── users.ts         # 模拟用户数据（UserProfileVO 格式）
    ├── products.ts      # 模拟商品数据（ProductVO + ProductDetailVO 格式，specInfo 为 JSON 字符串）
    ├── carts.ts         # 模拟购物车数据（CartVO 格式，含 totalAmount/totalQuantity/allSelected）
    └── orders.ts        # 模拟订单数据（OrderVO + OrderDetailVO 格式）
```

> **Mock 数据注意事项**: 
> - 所有响应必须包裹在 `Result<T>` 结构中（code: 200, message: "操作成功"）
> - 分页接口返回 `PageResult<T>` 结构（total, pageNum, pageSize, records）
> - `specInfo` 字段为 JSON 字符串，如 `'{"颜色":"红色","容量":"256G"}'`
> - `images` 字段（评价图片）也是 JSON 字符串

### C. 参考资源

- [Vue 3 官方文档](https://vuejs.org/)
- [Element Plus 文档](https://element-plus.org/)
- [Pinia 文档](https://pinia.vuejs.org/)
- [Vue Router 文档](https://router.vuejs.org/)
- [Vite 文档](https://vitejs.dev/)
- [TypeScript 手册](https://www.typescriptlang.org/docs/)

---

> **下一步**: 执行 Phase 1 开发计划时，请严格参照本目录下的 [CLAUDE.md](./CLAUDE.md) 前端编码规范生成代码。
