import { describe, it, expect } from 'vitest'
import { parseSpecInfo, formatSpecInfo, parseReviewImages } from '@/utils/spec-parser'

describe('parseSpecInfo', () => {
  it('parses valid JSON specInfo string', () => {
    const result = parseSpecInfo('{"颜色":"红色","容量":"256G"}')
    expect(result).toEqual({ '颜色': '红色', '容量': '256G' })
  })

  it('returns empty object for empty string', () => {
    expect(parseSpecInfo('')).toEqual({})
  })

  it('returns empty object for invalid JSON', () => {
    expect(parseSpecInfo('not-json')).toEqual({})
  })

  it('returns empty object for non-object JSON', () => {
    expect(parseSpecInfo('[1,2,3]')).toEqual({})
    expect(parseSpecInfo('null')).toEqual({})
  })
})

describe('formatSpecInfo', () => {
  it('formats specInfo object to readable string', () => {
    const result = formatSpecInfo({ '颜色': '红色', '容量': '256G' })
    expect(result).toBe('颜色: 红色, 容量: 256G')
  })

  it('handles JSON string input', () => {
    const result = formatSpecInfo('{"颜色":"红色"}')
    expect(result).toBe('颜色: 红色')
  })

  it('returns empty string for empty object', () => {
    expect(formatSpecInfo({})).toBe('')
  })
})

describe('parseReviewImages', () => {
  it('parses JSON array of image URLs', () => {
    const result = parseReviewImages('["img1.jpg","img2.jpg"]')
    expect(result).toEqual(['img1.jpg', 'img2.jpg'])
  })

  it('returns empty array for empty string', () => {
    expect(parseReviewImages('')).toEqual([])
  })

  it('returns empty array for invalid JSON', () => {
    expect(parseReviewImages('not-json')).toEqual([])
  })

  it('filters non-string items from array', () => {
    const result = parseReviewImages('["img1.jpg", 123, "img2.jpg"]')
    expect(result).toEqual(['img1.jpg', 'img2.jpg'])
  })

  it('returns empty array for non-array JSON', () => {
    expect(parseReviewImages('{"key": "value"}')).toEqual([])
  })
})
