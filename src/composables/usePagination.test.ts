import { describe, it, expect } from 'vitest'
import { usePagination } from '@/composables/usePagination'

describe('usePagination', () => {
  it('initializes with default values', () => {
    const pagination = usePagination()
    expect(pagination.currentPage.value).toBe(1)
    expect(pagination.pageSize.value).toBe(20)
    expect(pagination.total.value).toBe(0)
    expect(pagination.totalPages.value).toBe(0)
  })

  it('initializes with custom page size', () => {
    const pagination = usePagination(10)
    expect(pagination.pageSize.value).toBe(10)
  })

  it('calculates total pages correctly', () => {
    const pagination = usePagination(10)
    pagination.total.value = 55
    expect(pagination.totalPages.value).toBe(6)
  })

  it('goes to valid page', () => {
    const pagination = usePagination(10)
    pagination.total.value = 100
    pagination.goToPage(3)
    expect(pagination.currentPage.value).toBe(3)
  })

  it('prevents going beyond total pages', () => {
    const pagination = usePagination(10)
    pagination.total.value = 20
    pagination.goToPage(5)
    expect(pagination.currentPage.value).toBe(1)
  })

  it('prevents going to page 0', () => {
    const pagination = usePagination(10)
    pagination.goToPage(0)
    expect(pagination.currentPage.value).toBe(1)
  })

  it('setPageSize resets to page 1', () => {
    const pagination = usePagination(20)
    pagination.goToPage(2)
    pagination.setPageSize(10)
    expect(pagination.currentPage.value).toBe(1)
    expect(pagination.pageSize.value).toBe(10)
  })

  it('reset clears current page and total', () => {
    const pagination = usePagination(10)
    pagination.total.value = 100
    pagination.goToPage(5)
    pagination.reset()
    expect(pagination.currentPage.value).toBe(1)
    expect(pagination.total.value).toBe(0)
  })
})
