import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/home/HomePage.vue'),
    meta: { title: '首页', requiresAuth: false },
  },
  {
    path: '/products',
    name: 'product-list',
    component: () => import('@/views/product/ProductListPage.vue'),
    meta: { title: '商品列表', requiresAuth: false },
  },
  {
    path: '/products/:id',
    name: 'product-detail',
    component: () => import('@/views/product/ProductDetailPage.vue'),
    meta: { title: '商品详情', requiresAuth: false },
  },
  {
    path: '/search',
    name: 'search',
    component: () => import('@/views/product/SearchResultPage.vue'),
    meta: { title: '搜索结果', requiresAuth: false },
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/user/LoginPage.vue'),
    meta: { title: '登录', guest: true },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/user/RegisterPage.vue'),
    meta: { title: '注册', guest: true },
  },
  {
    path: '/cart',
    name: 'cart',
    component: () => import('@/views/cart/CartPage.vue'),
    meta: { title: '购物车', requiresAuth: true },
  },
  {
    path: '/checkout',
    name: 'checkout',
    component: () => import('@/views/order/CheckoutPage.vue'),
    meta: { title: '确认订单', requiresAuth: true },
  },
  {
    path: '/orders',
    name: 'order-list',
    component: () => import('@/views/order/OrderListPage.vue'),
    meta: { title: '我的订单', requiresAuth: true },
  },
  {
    path: '/orders/:id',
    name: 'order-detail',
    component: () => import('@/views/order/OrderDetailPage.vue'),
    meta: { title: '订单详情', requiresAuth: true },
  },
  {
    path: '/pay/:orderNo',
    name: 'payment',
    component: () => import('@/views/order/PaymentPage.vue'),
    meta: { title: '支付', requiresAuth: true },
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
        meta: { title: '个人资料' },
      },
      {
        path: 'address',
        name: 'address',
        component: () => import('@/views/user/AddressPage.vue'),
        meta: { title: '收货地址' },
      },
      {
        path: 'change-password',
        name: 'change-password',
        component: () => import('@/views/user/ChangePasswordPage.vue'),
        meta: { title: '修改密码' },
      },
    ],
  },
  {
    path: '/403',
    name: 'forbidden',
    component: () => import('@/views/error/ForbiddenPage.vue'),
    meta: { title: '禁止访问' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/error/NotFoundPage.vue'),
    meta: { title: '404' },
  },
]

export default routes
