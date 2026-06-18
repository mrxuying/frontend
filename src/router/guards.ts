import type { Router } from 'vue-router'
import { useUserStore } from '@/stores/user'

export function setupGuards(router: Router): void {
  router.beforeEach(async (to, _from, next) => {
    // 1. 设置页面标题
    const title = to.meta.title as string | undefined
    document.title = title ? `${title} - ShopOnline` : 'ShopOnline'

    const userStore = useUserStore()

    // 2. 需要登录但未登录 → 跳转登录
    if (to.meta.requiresAuth && !userStore.isLoggedIn) {
      next({ path: '/login', query: { redirect: to.fullPath } })
      return
    }

    // 3. 仅游客页面（登录/注册）已登录 → 跳转首页
    if (to.meta.guest && userStore.isLoggedIn) {
      next({ path: '/' })
      return
    }

    next()
  })
}
