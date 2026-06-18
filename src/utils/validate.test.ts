import { describe, it, expect } from 'vitest'
import { isValidPhone, isValidPassword, isValidUsername, requiredRule } from '@/utils/validate'

describe('isValidPhone', () => {
  it('accepts valid mobile numbers starting with 1[3-9]', () => {
    expect(isValidPhone('13812348000')).toBe(true)
    expect(isValidPhone('15900001111')).toBe(true)
    expect(isValidPhone('18888888888')).toBe(true)
  })

  it('rejects invalid phone numbers', () => {
    expect(isValidPhone('12345678901')).toBe(false)
    expect(isValidPhone('1381234')).toBe(false)
    expect(isValidPhone('')).toBe(false)
    expect(isValidPhone('abc')).toBe(false)
  })
})

describe('isValidPassword', () => {
  it('accepts passwords with 6-32 characters', () => {
    expect(isValidPassword('123456')).toBe(true)
    expect(isValidPassword('abcdefghijklmnopqrstuvwxyz123456')).toBe(true)
  })

  it('rejects short passwords', () => {
    expect(isValidPassword('12345')).toBe(false)
  })

  it('rejects long passwords', () => {
    expect(isValidPassword('a'.repeat(33))).toBe(false)
  })
})

describe('isValidUsername', () => {
  it('accepts valid usernames', () => {
    expect(isValidUsername('abc')).toBe(true)
    expect(isValidUsername('user_123')).toBe(true)
    expect(isValidUsername('TestUser')).toBe(true)
  })

  it('rejects short usernames', () => {
    expect(isValidUsername('ab')).toBe(false)
  })

  it('rejects usernames with special characters', () => {
    expect(isValidUsername('user-name')).toBe(false)
    expect(isValidUsername('user@name')).toBe(false)
  })
})

describe('requiredRule', () => {
  it('returns a rule with required field', () => {
    const rule = requiredRule('姓名')
    expect(rule.required).toBe(true)
    expect(rule.message).toBe('姓名不能为空')
    expect(rule.trigger).toBe('blur')
  })
})
