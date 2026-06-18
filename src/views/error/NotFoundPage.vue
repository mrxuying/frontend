<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

function goHome(): void {
  router.push('/')
}
</script>

<template>
  <div class="error-page">
    <div class="error-page__code">404</div>
    <h1 class="error-page__title">页面不存在</h1>
    <p class="error-page__description">抱歉，您访问的页面不存在或已被移除。</p>
    <el-button type="primary" @click="goHome">返回首页</el-button>
  </div>
</template>

<style lang="scss" scoped>
.error-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  text-align: center;
  padding: var(--spacing-xl);

  &__code {
    font-size: 120px;
    font-weight: 700;
    color: var(--text-placeholder);
    line-height: 1;
    margin-bottom: var(--spacing-md);
  }

  &__title {
    font-size: 24px;
    color: var(--text-primary);
    margin: 0 0 var(--spacing-sm);
  }

  &__description {
    font-size: 14px;
    color: var(--text-secondary);
    margin: 0 0 var(--spacing-lg);
  }
}
</style>
