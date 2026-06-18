<script setup lang="ts">
import AppHeader from '@/components/common/AppHeader.vue'
import AppFooter from '@/components/common/AppFooter.vue'
</script>

<template>
  <div class="default-layout">
    <AppHeader />
    <main class="default-layout__main">
      <router-view />
    </main>
    <AppFooter />
  </div>
</template>

<style lang="scss" scoped>
.default-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;

  &__main {
    flex: 1;
    max-width: var(--breakpoint-lg);
    width: 100%;
    margin: 0 auto;
    padding: var(--spacing-lg) var(--spacing-md);
  }
}

/* 移动端适配 */
@media (max-width: 768px) {
  .default-layout {
    &__main {
      padding: var(--spacing-sm);
    }
  }
}
</style>
