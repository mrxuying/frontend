import { defineStore } from 'pinia'
import { ref } from 'vue'
import http from '@/api'
import type { CategoryVO } from '@/api/types/product'

export const useAppStore = defineStore('app', () => {
  // --- State ---
  const categories = ref<CategoryVO[]>([])
  const loading = ref(false)
  const searchKeyword = ref('')

  // --- Actions ---

  /** 获取分类数据 */
  async function fetchCategories(): Promise<void> {
    if (categories.value.length > 0) return
    loading.value = true
    try {
      const res = await http.get<unknown, CategoryVO[]>('/categories')
      categories.value = res
    } finally {
      loading.value = false
    }
  }

  /** 设置搜索关键词 */
  function setSearchKeyword(keyword: string): void {
    searchKeyword.value = keyword
  }

  /** 设置全局加载状态 */
  function setLoading(value: boolean): void {
    loading.value = value
  }

  return {
    // State
    categories,
    loading,
    searchKeyword,
    // Actions
    fetchCategories,
    setSearchKeyword,
    setLoading,
  }
})
