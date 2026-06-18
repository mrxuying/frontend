import DOMPurify from 'dompurify'

/**
 * 使用 DOMPurify 清洗 HTML 字符串，防止 XSS 攻击
 * @param html 原始 HTML 字符串
 * @returns 清洗后的安全 HTML 字符串
 */
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'p', 'br', 'b', 'i', 'u', 'strong', 'em', 'span', 'div',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'img', 'a', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'td', 'th',
      'mark', 'sub', 'sup', 'pre', 'code', 'blockquote', 'hr',
    ],
    ALLOWED_ATTR: ['src', 'alt', 'href', 'title', 'class', 'style', 'width', 'height'],
  })
}
