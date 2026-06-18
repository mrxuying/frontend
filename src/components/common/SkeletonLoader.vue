<script setup lang="ts">
withDefaults(
  defineProps<{
    type?: 'card' | 'list' | 'detail'
    count?: number
  }>(),
  {
    type: 'card',
    count: 8,
  },
)
</script>

<template>
  <div :class="['skeleton-loader', `skeleton-loader--${type}`]">
    <!-- 卡片骨架屏 -->
    <template v-if="type === 'card'">
      <div v-for="i in count" :key="i" class="skeleton-card">
        <el-skeleton animated>
          <template #template>
            <div class="skeleton-card__image">
              <el-skeleton-item variant="image" style="width: 100%; height: 100%" />
            </div>
            <div class="skeleton-card__info">
              <el-skeleton-item variant="text" style="width: 90%" />
              <el-skeleton-item variant="text" style="width: 60%" />
              <div style="display: flex; justify-content: space-between; margin-top: 8px">
                <el-skeleton-item variant="text" style="width: 40%" />
                <el-skeleton-item variant="text" style="width: 30%" />
              </div>
            </div>
          </template>
        </el-skeleton>
      </div>
    </template>

    <!-- 列表骨架屏 -->
    <template v-if="type === 'list'">
      <div v-for="i in count" :key="i" class="skeleton-list">
        <el-skeleton animated>
          <template #template>
            <div style="display: flex; gap: 16px; padding: 12px 0">
              <el-skeleton-item variant="image" style="width: 100px; height: 100px" />
              <div style="flex: 1">
                <el-skeleton-item variant="text" style="width: 70%" />
                <el-skeleton-item variant="text" style="width: 40%" />
                <el-skeleton-item variant="text" style="width: 30%" />
              </div>
            </div>
          </template>
        </el-skeleton>
      </div>
    </template>

    <!-- 详情骨架屏 -->
    <template v-if="type === 'detail'">
      <div class="skeleton-detail">
        <el-skeleton animated>
          <template #template>
            <div class="skeleton-detail__body">
              <el-skeleton-item variant="image" style="width: 400px; height: 400px" />
              <div class="skeleton-detail__meta">
                <el-skeleton-item variant="text" style="width: 80%" />
                <el-skeleton-item variant="text" style="width: 50%" />
                <el-skeleton-item variant="text" style="width: 30%" />
                <div style="display: flex; gap: 8px; margin-top: 16px">
                  <el-skeleton-item variant="button" style="width: 80px; height: 32px" />
                  <el-skeleton-item variant="button" style="width: 80px; height: 32px" />
                </div>
              </div>
            </div>
          </template>
        </el-skeleton>
      </div>
    </template>
  </div>
</template>

<style lang="scss" scoped>
.skeleton-loader--card {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--spacing-md);
}

.skeleton-card {
  background: var(--bg-white);
  border-radius: 8px;
  overflow: hidden;

  &__image {
    aspect-ratio: 1 / 1;
  }

  &__info {
    padding: var(--spacing-sm);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
}

.skeleton-list {
  background: var(--bg-white);
  padding: 0 var(--spacing-md);
}

.skeleton-detail {
  background: var(--bg-white);
  padding: var(--spacing-lg);

  &__body {
    display: flex;
    gap: var(--spacing-xl);
  }

  &__meta {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
}
</style>
