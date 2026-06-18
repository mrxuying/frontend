import { ref, computed, onUnmounted } from 'vue'

/**
 * 倒计时 Composable
 * @param totalSeconds 总秒数
 */
export function useCountdown(totalSeconds: number) {
  const remaining = ref(totalSeconds)
  let timer: ReturnType<typeof setInterval> | null = null

  const hours = computed(() => Math.floor(remaining.value / 3600))
  const minutes = computed(() => Math.floor((remaining.value % 3600) / 60))
  const seconds = computed(() => remaining.value % 60)

  const formatted = computed(() => {
    const h = String(hours.value).padStart(2, '0')
    const m = String(minutes.value).padStart(2, '0')
    const s = String(seconds.value).padStart(2, '0')
    if (hours.value > 0) {
      return `${h}:${m}:${s}`
    }
    return `${m}:${s}`
  })

  const isExpired = computed(() => remaining.value <= 0)

  function start() {
    if (timer) return
    timer = setInterval(() => {
      if (remaining.value > 0) {
        remaining.value--
      } else {
        stop()
      }
    }, 1000)
  }

  function stop() {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  function reset(newTotal?: number) {
    stop()
    remaining.value = newTotal ?? totalSeconds
  }

  onUnmounted(() => {
    stop()
  })

  return { remaining, hours, minutes, seconds, formatted, isExpired, start, stop, reset }
}
