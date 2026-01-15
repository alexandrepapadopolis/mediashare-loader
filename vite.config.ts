import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react()],
  root: 'ui',
  build: {
    outDir: '../dist/ui',
    emptyOutDir: true
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./ui/src', import.meta.url)) }
  },
  server: {
    port: 5174
  }
})
