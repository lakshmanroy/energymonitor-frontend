import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Forward /api calls to Spring Boot, so the browser sees a single origin
      '/api': { target: 'http://localhost:8080', changeOrigin: false },
    },
  },
})
