import { ElMessageBox } from 'element-plus'

/**
 * 二次确认弹窗（基于 ElMessageBox.confirm 封装）
 * @returns true 表示确认，false 表示取消
 */
export async function showConfirm(
  message = '确定要执行此操作吗？',
  title = '提示',
  options?: {
    confirmText?: string
    cancelText?: string
    type?: 'warning' | 'info' | 'error'
  },
): Promise<boolean> {
  try {
    await ElMessageBox.confirm(message, title, {
      confirmButtonText: options?.confirmText || '确定',
      cancelButtonText: options?.cancelText || '取消',
      type: options?.type || 'warning',
      draggable: true,
    })
    return true
  } catch {
    return false
  }
}
