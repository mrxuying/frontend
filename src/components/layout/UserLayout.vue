<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'
import AppHeader from '@/components/common/AppHeader.vue'
import AppFooter from '@/components/common/AppFooter.vue'

const router = useRouter()
const route = useRoute()

const menuItems = [
  { label: '个人资料', path: '/user/profile', icon: 'User' },
  { label: '收货地址', path: '/user/address', icon: 'Location' },
  { label: '修改密码', path: '/user/change-password', icon: 'Lock' },
]

function isActive(path: string): boolean {
  return route.path === path
}

function navigateTo(path: string): void {
  router.push(path)
}
</script>

<template>
  <div class="user-layout">
    <AppHeader />
    <div class="user-layout__body">
      <div class="user-layout__sidebar">
        <div class="user-layout__menu-title">个人中心</div>
        <ul class="user-layout__menu">
          <li
            v-for="item in menuItems"
            :key="item.path"
            :class="['user-layout__menu-item', { 'is-active': isActive(item.path) }]"
            @click="navigateTo(item.path)"
          >
            <el-icon class="user-layout__menu-icon">
              <component :is="item.icon" />
            </el-icon>
            <span>{{ item.label }}</span>
          </li>
        </ul>
      </div>
      <main class="user-layout__content">
        <router-view />
      </main>
    </div>
    <AppFooter />
  </div>
</template>

<style lang="scss" scoped>
.user-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;

  &__body {
    flex: 1;
    max-width: var(--breakpoint-lg);
    width: 100%;
    margin: 0 auto;
    padding: var(--spacing-lg) var(--spacing-md);
    display: flex;
    gap: var(--spacing-lg);
  }

  &__sidebar {
    width: 200px;
    flex-shrink: 0;
    background: var(--bg-white);
    border-radius: var(--border-radius);
    padding: var(--spacing-md) 0;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  }

  &__menu-title {
    font-size: 16px;
    font-weight: 600;
    padding: 0 var(--spacing-md) var(--spacing-md);
    border-bottom: 1px solid var(--border-color);
    margin-bottom: var(--spacing-sm);
  }

  &__menu {
    padding: 0;
  }

  &__menu-item {
    display: flex;
    align-items: center;
    gap: var(--spacing-sm);
    padding: var(--spacing-sm) var(--spacing-md);
    cursor: pointer;
    color: var(--text-regular);
    transition: all 0.2s;

    &:hover {
      background-color: #f0f7ff;
      color: var(--color-primary);
    }

    &.is-active {
      background-color: #ecf5ff;
      color: var(--color-primary);
      font-weight: 500;
      border-right: 3px solid var(--color-primary);
    }
  }

  &__menu-icon {
    font-size: 16px;
  }

  &__content {
    flex: 1;
    min-width: 0;
    background: var(--bg-white);
    border-radius: var(--border-radius);
    padding: var(--spacing-lg);
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  }
}

/* 移动端适配 */
@media (max-width: 768px) {
  .user-layout {
    &__body {
      flex-direction: column;
      padding: var(--spacing-sm);
      gap: var(--spacing-sm);
    }

    &__sidebar {
      width: 100%;
    }

    &__content {
      padding: var(--spacing-md);
    }
  }
}
</style>
