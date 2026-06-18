<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useCartStore } from '@/stores/cart'
import { storeToRefs } from 'pinia'
import SearchBar from './SearchBar.vue'

const router = useRouter()
const userStore = useUserStore()
const cartStore = useCartStore()
const { isLoggedIn, nickname } = storeToRefs(userStore)
const { totalQuantity } = storeToRefs(cartStore)

const mobileMenuOpen = ref(false)

function toggleMobileMenu(): void {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

function closeMobileMenu(): void {
  mobileMenuOpen.value = false
}

function goToCart(): void {
  if (!isLoggedIn.value) {
    router.push('/login?redirect=/cart')
    return
  }
  router.push('/cart')
}

function goToLogin(): void {
  router.push('/login')
}

function goToRegister(): void {
  router.push('/register')
}

function goToUserCenter(): void {
  router.push('/user/profile')
}

function goToOrders(): void {
  router.push('/orders')
}

function handleLogout(): void {
  userStore.logout()
  router.push('/')
}

function handleSearch(keyword: string): void {
  closeMobileMenu()
  if (!keyword.trim()) return
  router.push({ name: 'search', query: { q: keyword } })
}
</script>

<template>
  <header class="app-header">
    <div class="app-header__inner">
      <!-- Logo -->
      <div class="app-header__logo" @click="router.push('/')">
        <span class="app-header__logo-text">ShopOnline</span>
      </div>

      <!-- 搜索栏 -->
      <div class="app-header__search">
        <SearchBar @search="handleSearch" />
      </div>

      <!-- 移动端菜单按钮 -->
      <button class="app-header__menu-btn" @click="toggleMobileMenu">
        <span :class="{ 'is-open': mobileMenuOpen }" />
      </button>

      <!-- 导航菜单 -->
      <nav :class="['app-header__nav', { 'is-open': mobileMenuOpen }]">
        <el-button text @click="router.push('/products'); closeMobileMenu()">全部商品</el-button>
        <el-badge :value="totalQuantity" :hidden="totalQuantity === 0" :max="99">
          <el-button text @click="goToCart(); closeMobileMenu()">购物车</el-button>
        </el-badge>

        <template v-if="isLoggedIn">
          <el-dropdown trigger="click">
            <el-button text>
              {{ nickname || '我的' }}
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="goToUserCenter(); closeMobileMenu()">个人中心</el-dropdown-item>
                <el-dropdown-item @click="goToOrders(); closeMobileMenu()">我的订单</el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout(); closeMobileMenu()">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <template v-else>
          <el-button text @click="goToLogin(); closeMobileMenu()">登录</el-button>
          <el-button type="primary" size="small" @click="goToRegister(); closeMobileMenu()">注册</el-button>
        </template>
      </nav>
    </div>
  </header>
</template>

<style lang="scss" scoped>
.app-header {
  background: var(--bg-white);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 0;
  z-index: 1000;

  &__inner {
    max-width: var(--breakpoint-lg);
    margin: 0 auto;
    display: flex;
    align-items: center;
    padding: 0 var(--spacing-md);
    height: 60px;
    gap: var(--spacing-lg);
  }

  &__logo {
    cursor: pointer;
    flex-shrink: 0;
  }

  &__logo-text {
    font-size: 22px;
    font-weight: 700;
    color: var(--color-primary);
    letter-spacing: 1px;
  }

  &__search {
    flex: 1;
    max-width: 500px;
  }

  &__menu-btn {
    display: none;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 36px;
    height: 36px;
    background: none;
    border: none;
    cursor: pointer;
    padding: 6px;

    span {
      display: block;
      width: 22px;
      height: 2px;
      background: var(--text-primary);
      border-radius: 1px;
      position: relative;
      transition: all 0.3s;

      &::before,
      &::after {
        content: '';
        display: block;
        width: 22px;
        height: 2px;
        background: var(--text-primary);
        border-radius: 1px;
        position: absolute;
        left: 0;
        transition: all 0.3s;
      }

      &::before {
        top: -7px;
      }

      &::after {
        top: 7px;
      }

      &.is-open {
        background: transparent;

        &::before {
          top: 0;
          transform: rotate(45deg);
        }

        &::after {
          top: 0;
          transform: rotate(-45deg);
        }
      }
    }
  }

  &__nav {
    display: flex;
    align-items: center;
    gap: var(--spacing-xs);
    flex-shrink: 0;
  }
}

/* 移动端适配 */
@media (max-width: 768px) {
  .app-header {
    &__inner {
      gap: var(--spacing-sm);
      padding: 0 var(--spacing-sm);
    }

    &__logo-text {
      font-size: 18px;
    }

    &__search {
      max-width: none;
    }

    &__menu-btn {
      display: flex;
    }

    &__nav {
      display: none;
      position: absolute;
      top: 60px;
      left: 0;
      right: 0;
      background: var(--bg-white);
      flex-direction: column;
      align-items: stretch;
      padding: var(--spacing-md);
      gap: var(--spacing-sm);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      z-index: 999;

      &.is-open {
        display: flex;
      }
    }
  }
}
</style>
