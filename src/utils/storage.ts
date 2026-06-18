/**
 * localStorage/sessionStorage 封装
 * 统一 JSON 序列化/反序列化 + try-catch
 */

function getStorage(storage: Storage) {
  return {
    get<T>(key: string): T | null {
      try {
        const value = storage.getItem(key)
        if (value === null) return null
        return JSON.parse(value) as T
      } catch {
        return null
      }
    },

    set<T>(key: string, value: T): void {
      try {
        storage.setItem(key, JSON.stringify(value))
      } catch {
        // 存储满或私有模式
        console.warn(`Failed to set storage key: ${key}`)
      }
    },

    remove(key: string): void {
      try {
        storage.removeItem(key)
      } catch {
        console.warn(`Failed to remove storage key: ${key}`)
      }
    },

    clear(): void {
      try {
        storage.clear()
      } catch {
        console.warn('Failed to clear storage')
      }
    },
  }
}

export const storage = getStorage(window.localStorage)
export const session = getStorage(window.sessionStorage)
