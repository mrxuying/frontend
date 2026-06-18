<script setup lang="ts">
withDefaults(
  defineProps<{
    description?: string
    image?: string
    actionText?: string
  }>(),
  {
    description: '暂无数据',
    image: '',
    actionText: '',
  },
)

const emit = defineEmits<{
  action: []
}>()
</script>

<template>
  <div class="empty-state">
    <div class="empty-state__icon">
      <el-icon :size="64" color="#c0c4cc">
        <FolderOpened />
      </el-icon>
    </div>
    <p class="empty-state__description">{{ description }}</p>
    <el-button v-if="actionText" type="primary" @click="emit('action')">
      {{ actionText }}
    </el-button>
  </div>
</template>

<style lang="scss" scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-xl) var(--spacing-md);
  min-height: 200px;

  &__icon {
    margin-bottom: var(--spacing-md);
  }

  &__description {
    font-size: 14px;
    color: var(--text-secondary);
    margin: 0 0 var(--spacing-md);
  }
}
</style>
