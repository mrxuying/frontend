<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { SEARCH_DEBOUNCE_MS } from '@/utils/constants'

const emit = defineEmits<{
  search: [keyword: string]
}>()

const route = useRoute()
const keyword = ref('')

// 从 URL query 同步关键词
watch(
  () => route.query.q,
  (val) => {
    if (val && typeof val === 'string') {
      keyword.value = val
    }
  },
  { immediate: true },
)

let timer: ReturnType<typeof setTimeout> | null = null

function onInput(value: string): void {
  // 防抖处理
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    if (value.trim()) {
      emit('search', value.trim())
    }
  }, SEARCH_DEBOUNCE_MS)
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Enter') {
    if (timer) clearTimeout(timer)
    if (keyword.value.trim()) {
      emit('search', keyword.value.trim())
    }
  }
}
</script>

<template>
  <div class="search-bar">
    <el-input
      v-model="keyword"
      placeholder="搜索商品..."
      :prefix-icon="Search"
      clearable
      size="large"
      @input="onInput"
      @keydown="onKeydown"
      @clear="emit('search', '')"
    />
  </div>
</template>

<style lang="scss" scoped>
.search-bar {
  width: 100%;
}
</style>
