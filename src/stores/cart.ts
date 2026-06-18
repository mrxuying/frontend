import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import http from '@/api'
import type { CartItemDTO, CartItemVO, CartVO } from '@/api/types/cart'

export const useCartStore = defineStore('cart', () => {
  // --- State ---
  const items = ref<CartItemVO[]>([])
  const totalAmount = ref(0)
  const totalQuantity = ref(0)
  const allSelected = ref(false)

  // --- Getters ---
  /** 是否为空购物车 */
  const isEmpty = computed(() => items.value.length === 0)

  /** 选中商品列表 */
  const selectedItems = computed(() => items.value.filter((item) => item.selected))

  /** 选中商品数量 */
  const selectedCount = computed(() => selectedItems.value.length)

  // --- Actions ---

  /** 获取购物车 */
  async function fetchCart(): Promise<void> {
    const res = await http.get<unknown, CartVO>('/cart')
    items.value = res.items
    totalAmount.value = res.totalAmount
    totalQuantity.value = res.totalQuantity
    allSelected.value = res.allSelected
  }

  /** 添加商品到购物车 */
  async function addToCart(data: CartItemDTO): Promise<void> {
    await http.post('/cart', data)
    await fetchCart()
  }

  /** 修改商品数量 */
  async function updateQuantity(skuId: number, quantity: number): Promise<void> {
    await http.put(`/cart/${skuId}`, null, { params: { quantity } })
    await fetchCart()
  }

  /** 删除购物车商品 */
  async function removeItem(skuId: number): Promise<void> {
    await http.delete(`/cart/${skuId}`)
    await fetchCart()
  }

  /** 全选/取消全选 */
  async function selectAll(selected: boolean): Promise<void> {
    await http.put('/cart/select-all', { selected })
    await fetchCart()
  }

  /** 清空购物车状态 */
  function clearCart(): void {
    items.value = []
    totalAmount.value = 0
    totalQuantity.value = 0
    allSelected.value = false
  }

  return {
    // State
    items,
    totalAmount,
    totalQuantity,
    allSelected,
    // Getters
    isEmpty,
    selectedItems,
    selectedCount,
    // Actions
    fetchCart,
    addToCart,
    updateQuantity,
    removeItem,
    selectAll,
    clearCart,
  }
})
