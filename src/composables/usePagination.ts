import { ref, computed } from 'vue'

export function usePagination(initialPageSize = 20) {
  const currentPage = ref(1)
  const pageSize = ref(initialPageSize)
  const total = ref(0)

  const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

  function goToPage(page: number) {
    if (page >= 1 && page <= totalPages.value) {
      currentPage.value = page
    }
  }

  function setPageSize(size: number) {
    pageSize.value = size
    currentPage.value = 1
  }

  function reset() {
    currentPage.value = 1
    total.value = 0
  }

  return { currentPage, pageSize, total, totalPages, goToPage, setPageSize, reset }
}
