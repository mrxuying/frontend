import { defineConfig } from 'vitest/config'
import { fileURLToPath, URL } from 'url'

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.ts'],
    coverage: {
      include: ['src/utils/**', 'src/composables/**', 'src/stores/**', 'src/api/**'],
      exclude: ['src/api/types/**'],
    },
  },
})
