import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useCountdown } from '@/composables/useCountdown'

describe('useCountdown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('initializes with total seconds', () => {
    const cd = useCountdown(120)
    expect(cd.remaining.value).toBe(120)
    expect(cd.isExpired.value).toBe(false)
  })

  it('counts down when started', () => {
    const cd = useCountdown(10)
    cd.start()
    vi.advanceTimersByTime(3000)
    expect(cd.remaining.value).toBe(7)
    expect(cd.formatted.value).toBe('00:07')
  })

  it('stops counting when stopped', () => {
    const cd = useCountdown(10)
    cd.start()
    vi.advanceTimersByTime(3000)
    cd.stop()
    vi.advanceTimersByTime(5000)
    expect(cd.remaining.value).toBe(7)
  })

  it('shows hours in formatted when > 3600 seconds', () => {
    const cd = useCountdown(3661)
    cd.start()
    vi.advanceTimersByTime(0)
    expect(cd.formatted.value).toBe('01:01:01')
  })

  it('expires correctly', () => {
    const cd = useCountdown(2)
    cd.start()
    vi.advanceTimersByTime(3000)
    expect(cd.remaining.value).toBe(0)
    expect(cd.isExpired.value).toBe(true)
  })

  it('resets to new total', () => {
    const cd = useCountdown(10)
    cd.start()
    vi.advanceTimersByTime(5000)
    cd.reset(20)
    expect(cd.remaining.value).toBe(20)
    expect(cd.isExpired.value).toBe(false)
  })

  it('formatted returns MM:SS for less than 1 hour', () => {
    const cd = useCountdown(65)
    cd.start()
    vi.advanceTimersByTime(0)
    expect(cd.formatted.value).toBe('01:05')
  })
})
