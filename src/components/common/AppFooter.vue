<script setup lang="ts">
const currentYear = new Date().getFullYear()
</script>

<template>
  <footer class="app-footer">
    <div class="app-footer__inner">
      <div class="app-footer__links">
        <a href="#" class="app-footer__link">关于我们</a>
        <a href="#" class="app-footer__link">帮助中心</a>
        <a href="#" class="app-footer__link">隐私政策</a>
        <a href="#" class="app-footer__link">服务条款</a>
      </div>
      <p class="app-footer__copyright">
        &copy; {{ currentYear }} ShopOnline. All rights reserved.
      </p>
    </div>
  </footer>
</template>

<style lang="scss" scoped>
.app-footer {
  background: var(--bg-white);
  border-top: 1px solid var(--border-color);
  padding: var(--spacing-lg) var(--spacing-md);
  margin-top: auto;

  &__inner {
    max-width: var(--breakpoint-lg);
    margin: 0 auto;
    text-align: center;
  }

  &__links {
    display: flex;
    justify-content: center;
    gap: var(--spacing-lg);
    margin-bottom: var(--spacing-sm);
  }

  &__link {
    color: var(--text-secondary);
    font-size: 13px;

    &:hover {
      color: var(--color-primary);
    }
  }

  &__copyright {
    color: var(--text-placeholder);
    font-size: 12px;
    margin: 0;
  }
}
</style>
