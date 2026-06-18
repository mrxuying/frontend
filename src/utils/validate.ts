/**
 * 常用表单校验规则
 */

/** 手机号正则 */
const PHONE_REGEX = /^1[3-9]\d{9}$/

/** 密码正则：6-32 位字符 */
const PASSWORD_REGEX = /^.{6,32}$/

/** 用户名正则：3-20 位字母数字下划线 */
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/

/**
 * 校验手机号
 */
export function isValidPhone(phone: string): boolean {
  return PHONE_REGEX.test(phone)
}

/**
 * 校验密码长度
 */
export function isValidPassword(password: string): boolean {
  return PASSWORD_REGEX.test(password)
}

/**
 * 校验用户名
 */
export function isValidUsername(username: string): boolean {
  return USERNAME_REGEX.test(username)
}

/**
 * 手机号校验规则（Element Plus Form）
 */
export const phoneRule = {
  pattern: PHONE_REGEX,
  message: '请输入正确的手机号',
  trigger: 'blur' as const,
}

/**
 * 密码校验规则（Element Plus Form）
 */
export const passwordRule = {
  pattern: PASSWORD_REGEX,
  message: '密码长度为 6-32 位',
  trigger: 'blur' as const,
}

/**
 * 必填校验规则
 */
export function requiredRule(label: string) {
  return {
    required: true,
    message: `${label}不能为空`,
    trigger: 'blur' as const,
  }
}
