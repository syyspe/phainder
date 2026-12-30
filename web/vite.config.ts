import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the site under the repo's name.
  base: '/phainder/',
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/phainder/pharmacies.json': { target: 'https://syyspe.github.io', changeOrigin: true },
    },
  },
  test: {
    // Playwright's tests in e2e/ also end in .spec.ts, so keep Vitest to src/.
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
