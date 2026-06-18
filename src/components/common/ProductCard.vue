<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import type { ProductVO } from '@/api/types/product'
import { formatPrice, formatNumber } from '@/utils/format'

const props = withDefaults(
  defineProps<{
    product: ProductVO
    size?: 'small' | 'medium' | 'large'
  }>(),
  {
    size: 'medium',
  },
)

const emit = defineEmits<{
  click: [id: number]
}>()

const router = useRouter()

const displayPrice = computed(() => formatPrice(props.product.price))
const displaySales = computed(() => `已售 ${formatNumber(props.product.sales)}`)

function handleClick(): void {
  emit('click', props.product.id)
  router.push({ name: 'product-detail', params: { id: props.product.id } })
}
</script>

<template>
  <div :class="['product-card', `product-card--${size}`]" @click="handleClick">
    <div class="product-card__image">
      <el-image
        :src="product.mainImage"
        :alt="product.name"
        fit="cover"
        lazy
        class="product-card__img"
      >
        <template #error>
          <div class="product-card__img-placeholder">
            <el-icon :size="40"><Picture /></el-icon>
          </div>
        </template>
      </el-image>
    </div>
    <div class="product-card__info">
      <p class="product-card__name text-ellipsis-2">
        <slot name="name" :product="product">
          {{ product.name }}
        </slot>
      </p>
      <p v-if="product.subtitle" class="product-card__subtitle text-ellipsis">
        {{ product.subtitle }}
      </p>
      <div class="product-card__footer">
        <span class="product-card__price price-text price-text--medium">{{ displayPrice }}</span>
        <span class="product-card__sales">{{ displaySales }}</span>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.product-card {
  background: var(--bg-white);
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  transition:
    transform 0.2s,
    box-shadow 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  &__image {
    position: relative;
    width: 100%;
    aspect-ratio: 1 / 1;
    overflow: hidden;
    background: #f5f5f5;
  }

  &__img {
    width: 100%;
    height: 100%;
  }

  &__img-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--text-placeholder);
  }

  &__info {
    padding: var(--spacing-sm);
  }

  &__name {
    font-size: 14px;
    color: var(--text-primary);
    margin-bottom: var(--spacing-xs);
    line-height: 1.4;
    min-height: 2.8em;
  }

  &__subtitle {
    font-size: 12px;
    color: var(--text-secondary);
    margin-bottom: var(--spacing-sm);
  }

  &__footer {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
  }

  &__sales {
    font-size: 12px;
    color: var(--text-secondary);
  }
}
</style>
