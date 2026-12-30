import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    // Playwright's tests in e2e/ also end in .spec.ts, so keep Vitest to src/.
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
