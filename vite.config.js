import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://ec2-13-49-21-140.eu-north-1.compute.amazonaws.com:8080',
        changeOrigin: true,
      },
      '/health': {
        target: 'http://ec2-13-49-21-140.eu-north-1.compute.amazonaws.com:8080',
        changeOrigin: true,
      },
    },
  },
})
