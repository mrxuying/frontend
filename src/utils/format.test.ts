import { describe, it, expect } from 'vitest'
import { formatPrice, formatDate, maskPhone, formatNumber } from '@/utils/format'

describe('formatPrice', () => {
  it('formats cents to yuan with ¥ symbol', () => {
    expect(formatPrice(129900)).toBe('¥1,299.00')
  })

  it('formats zero correctly', () => {
    expect(formatPrice(0)).toBe('¥0.00')
  })

  it('formats single digit cents', () => {
    expect(formatPrice(1)).toBe('¥0.01')
  })

  it('formats large amounts', () => {
    expect(formatPrice(1000000)).toBe('¥10,000.00')
  })
})

describe('formatDate', () => {
  it('formats ISO date string to default format', () => {
    const result = formatDate('2025-06-11T10:30:00')
    expect(result).toContain('2025')
    expect(result).toContain('06')
    expect(result).toContain('10:30:00')
  })

  it('returns empty string for empty input', () => {
    expect(formatDate('')).toBe('')
  })

  it('returns original string for invalid date', () => {
    expect(formatDate('not-a-date')).toBe('not-a-date')
  })
})

describe('maskPhone', () => {
  it('masks middle 4 digits of phone number', () => {
    expect(maskPhone('13812348000')).toBe('138****8000')
  })

  it('returns already masked phone as-is', () => {
    expect(maskPhone('138****8000')).toBe('138****8000')
  })

  it('returns empty string for empty input', () => {
    expect(maskPhone('')).toBe('')
  })
})

describe('formatNumber', () => {
  it('returns string for small numbers', () => {
    expect(formatNumber(999)).toBe('999')
  })

  it('formats ten-thousands as wan', () => {
    expect(formatNumber(10000)).toBe('1.0万')
  })

  it('formats 25600 as 2.6万', () => {
    expect(formatNumber(25600)).toBe('2.6万')
  })
})
