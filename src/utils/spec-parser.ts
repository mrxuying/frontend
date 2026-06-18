/**
 * specInfo JSON 字符串解析工具
 * 统一 try-catch + 降级展示
 */

/**
 * 解析 specInfo JSON 字符串
 * @param specInfo JSON 字符串，如 '{"颜色":"红色","容量":"256G"}'
 * @returns 解析后的对象，解析失败返回空对象
 */
export function parseSpecInfo(specInfo: string): Record<string, string> {
  if (!specInfo) return {}
  try {
    const parsed = JSON.parse(specInfo)
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      return parsed as Record<string, string>
    }
    return {}
  } catch {
    return {}
  }
}

/**
 * 将 specInfo 对象格式化为展示字符串
 * @param specInfo specInfo 对象或 JSON 字符串
 * @returns 格式化字符串，如 "颜色: 红色, 容量: 256G"
 */
export function formatSpecInfo(specInfo: Record<string, string> | string): string {
  const spec = typeof specInfo === 'string' ? parseSpecInfo(specInfo) : specInfo
  return Object.entries(spec)
    .map(([key, value]) => `${key}: ${value}`)
    .join(', ')
}

/**
 * 解析评价图片 JSON 字符串
 * @param images JSON 字符串数组
 * @returns 图片 URL 数组
 */
export function parseReviewImages(images: string): string[] {
  if (!images) return []
  try {
    const parsed = JSON.parse(images)
    if (Array.isArray(parsed)) {
      return parsed.filter((item) => typeof item === 'string')
    }
    return []
  } catch {
    return []
  }
}
