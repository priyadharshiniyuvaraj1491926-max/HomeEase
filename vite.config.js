import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/services/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
      },
      '/auth/api': {
        target: 'http://127.0.0.1:5000',
      },
      '/bookings/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
  },
})
