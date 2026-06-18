# ShopOnline — 用户端前端

基于 Vue 3 + TypeScript + Element Plus 构建的 B2C 电商网站用户端 SPA（单页应用）。

## 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| Vue | ^3.5 | 前端框架 |
| TypeScript | ~5.6 / ^6.0 | 类型系统 |
| Vite | ^6.0 / ^8.0 | 构建工具 |
| Element Plus | ^2.9 | UI 组件库 |
| Pinia | ^2.3 | 状态管理 |
| Vue Router | ^4.5 | 路由管理 |
| Axios | ^1.7 | HTTP 客户端 |
| Sass/SCSS | ^1.83 | CSS 预处理 |
| DOMPurify | ^3.x | XSS 防护 |

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 10

### 安装与启动

```bash
# 安装依赖
npm install

# 开发模式启动（默认 http://localhost:5173）
npm run dev

# 生产构建
npm run build

# 预览生产构建
npm run preview
```

### 环境变量

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `VITE_API_BASE_URL` | 后端 API 地址 | `http://localhost:8080` |

环境变量文件：
- `.env` — 通用环境变量
- `.env.development` — 开发环境
- `.env.production` — 生产环境

## 项目结构

```
src/
├── api/                    # API 请求层
│   ├── index.ts            # Axios 实例 + 拦截器（Token 注入、401 刷新、错误处理）
│   ├── modules/            # 按业务模块拆分 API 函数
│   │   ├── user.ts         # 用户相关 API
│   │   ├── product.ts      # 商品相关 API
│   │   ├── cart.ts         # 购物车相关 API
│   │   ├── order.ts        # 订单相关 API
│   │   └── payment.ts      # 支付相关 API
│   └── types/              # API 请求/响应类型定义
├── components/
│   ├── common/             # 通用组件
│   │   ├── AppHeader.vue   # 全局头部（含搜索栏、用户菜单、移动端汉堡菜单）
│   │   ├── AppFooter.vue   # 全局底部
│   │   ├── ProductCard.vue # 商品卡片（懒加载图片）
│   │   ├── SearchBar.vue   # 搜索栏（防抖 300ms）
│   │   ├── SkeletonLoader.vue # 骨架屏（card/list/detail 三种形态）
│   │   ├── EmptyState.vue  # 空数据占位
│   │   ├── Pagination.vue  # 分页组件
│   │   ├── ImageCarousel.vue # 图片轮播（缩略图导航 + 懒加载）
│   │   └── ConfirmDialog.vue # 二次确认弹窗
│   └── layout/             # 布局组件
│       ├── DefaultLayout.vue  # 默认布局（Header + 内容 + Footer）
│       └── UserLayout.vue     # 用户中心布局（侧边栏 + 内容）
├── composables/            # 组合式函数
│   ├── usePagination.ts    # 分页逻辑
│   ├── useDebounce.ts      # 防抖
│   └── useCountdown.ts     # 倒计时
├── router/                 # 路由配置
│   ├── index.ts            # 路由实例
│   ├── routes.ts           # 路由表（15 个页面，全部懒加载）
│   └── guards.ts           # 导航守卫（认证检查、标题设置）
├── stores/                 # Pinia 状态管理
│   ├── user.ts             # 用户状态（Token 管理、登录/注册）
│   ├── cart.ts             # 购物车状态
│   └── app.ts              # 应用全局状态
├── utils/                  # 工具函数
│   ├── format.ts           # formatPrice、formatDate、formatNumber、maskPhone
│   ├── validate.ts         # 表单校验（手机号、密码、用户名）
│   ├── storage.ts          # localStorage/sessionStorage 封装
│   ├── spec-parser.ts      # specInfo JSON 解析 + 格式化
│   ├── sanitize.ts         # DOMPurify HTML 清洗（XSS 防护）
│   ├── constants.ts        # 常量定义（订单/支付状态映射、排序选项等）
│   └── confirm.ts          # 二次确认弹窗封装
├── views/                  # 页面视图
│   ├── home/               # 首页
│   ├── product/            # 商品列表、详情、搜索结果
│   ├── cart/               # 购物车
│   ├── order/              # 确认订单、订单列表、订单详情、支付
│   ├── user/               # 登录、注册、个人资料、地址管理、修改密码
│   └── error/              # 404、403
└── types/                  # 全局类型声明
```

## 页面路由

| 路径 | 页面 | 认证 |
|------|------|------|
| `/` | 首页 | 否 |
| `/products` | 商品列表 | 否 |
| `/products/:id` | 商品详情 | 否 |
| `/search` | 搜索结果 | 否 |
| `/login` | 登录 | 仅游客 |
| `/register` | 注册 | 仅游客 |
| `/cart` | 购物车 | 是 |
| `/checkout` | 确认订单 | 是 |
| `/orders` | 订单列表 | 是 |
| `/orders/:id` | 订单详情 | 是 |
| `/pay/:orderNo` | 支付 | 是 |
| `/user/profile` | 个人资料 | 是 |
| `/user/address` | 收货地址 | 是 |
| `/user/change-password` | 修改密码 | 是 |
| `/403` | 禁止访问 | 否 |
| `/:pathMatch(.*)*` | 404 | 否 |

## 开发命令

```bash
# 代码检查
npm run lint

# 代码格式化
npm run format

# TypeScript 类型检查
npm run type-check

# 构建生产版本
npm run build
```

## 部署

### Docker 部署

```bash
# 构建镜像
docker build -t shop-online-frontend .

# 启动容器
docker run -d -p 80:80 shop-online-frontend
```

### Nginx 手动部署

1. 构建项目：`npm run build`
2. 将 `dist/` 目录上传至服务器
3. 使用项目中的 `nginx.conf` 配置 Nginx

## 特性

- **TypeScript 严格模式** — 零 any，完整类型定义
- **路由懒加载** — 按页面拆分 chunk，减少首屏加载
- **图片懒加载** — ProductCard、ImageCarousel 使用 el-image lazy
- **骨架屏** — 所有列表页和数据加载场景使用 SkeletonLoader
- **XSS 防护** — DOMPurify 清洗富文本内容
- **Token 自动刷新** — 401 响应拦截器自动刷新 + 请求重试
- **API 重试机制** — 网络错误和 5xx 错误自动重试 1 次
- **响应式布局** — 桌面端/平板/移动端适配，移动端汉堡菜单
- **密码显隐切换** — 登录/注册/修改密码页面支持密码可见性切换
- **倒计时组件** — 待付款订单显示 30 分钟支付倒计时
- **全局错误处理** — Vue errorHandler + Axios 拦截器全覆盖

## 编码规范

严格遵循项目根目录下的 [CLAUDE.md](./CLAUDE.md) 前端编码规范。
