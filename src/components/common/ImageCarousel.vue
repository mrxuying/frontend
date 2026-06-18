<script setup lang="ts">
import { ref, computed } from 'vue'

const props = withDefaults(
  defineProps<{
    images: string[]
    height?: string
    aspectRatio?: string
  }>(),
  {
    height: undefined,
    aspectRatio: '16 / 9',
  },
)

const mainStyle = computed(() => {
  if (props.height) {
    return { height: props.height }
  }
  return { aspectRatio: props.aspectRatio }
})

const activeIndex = ref(0)

function onThumbnailClick(index: number): void {
  activeIndex.value = index
}

function onPrev(): void {
  if (activeIndex.value > 0) {
    activeIndex.value--
  } else {
    activeIndex.value = props.images.length - 1
  }
}

function onNext(): void {
  if (activeIndex.value < props.images.length - 1) {
    activeIndex.value++
  } else {
    activeIndex.value = 0
  }
}
</script>

<template>
  <div class="image-carousel">
    <!-- 主图区域 -->
    <div class="image-carousel__main" :style="mainStyle">
      <el-image
        v-if="images.length > 0"
        :src="images[activeIndex]"
        fit="cover"
        lazy
        class="image-carousel__main-img"
      />
      <div v-else class="image-carousel__placeholder">
        <el-icon :size="48" color="#c0c4cc"><Picture /></el-icon>
      </div>

      <!-- 左右箭头 -->
      <template v-if="images.length > 1">
        <div class="image-carousel__arrow image-carousel__arrow--left" @click="onPrev">
          <el-icon :size="20"><ArrowLeft /></el-icon>
        </div>
        <div class="image-carousel__arrow image-carousel__arrow--right" @click="onNext">
          <el-icon :size="20"><ArrowRight /></el-icon>
        </div>
      </template>
    </div>

    <!-- 缩略图导航 -->
    <div v-if="images.length > 1" class="image-carousel__thumbnails">
      <div
        v-for="(image, index) in images"
        :key="index"
        :class="[
          'image-carousel__thumbnail',
          { 'image-carousel__thumbnail--active': index === activeIndex },
        ]"
        @click="onThumbnailClick(index)"
      >
        <el-image :src="image" fit="cover" lazy class="image-carousel__thumbnail-img" />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.image-carousel {
  &__main {
    position: relative;
    background: #f5f5f5;
    border-radius: 4px;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__main-img {
    width: 100%;
    height: 100%;
  }

  &__placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  &__arrow {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 36px;
    height: 36px;
    background: rgba(0, 0, 0, 0.3);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    cursor: pointer;
    transition: background 0.2s;

    &:hover {
      background: rgba(0, 0, 0, 0.5);
    }

    &--left {
      left: 12px;
    }

    &--right {
      right: 12px;
    }
  }

  &__thumbnails {
    display: flex;
    gap: var(--spacing-sm);
    margin-top: var(--spacing-sm);
    overflow-x: auto;
  }

  &__thumbnail {
    width: 60px;
    height: 60px;
    border-radius: 4px;
    overflow: hidden;
    cursor: pointer;
    border: 2px solid transparent;
    flex-shrink: 0;

    &--active {
      border-color: var(--color-primary);
    }
  }

  &__thumbnail-img {
    width: 100%;
    height: 100%;
  }
}
</style>
