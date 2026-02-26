import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  worker: {
    format: 'es',
  },
  optimizeDeps: {
    exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/core-mt'],
  },
  server: {
    port: 3000,
    host: true,
    // Required for SharedArrayBuffer (used by @ffmpeg/core-mt multi-threaded WASM).
    // NOTE: COOP (Cross-Origin-Opener-Policy) restricts popup window access.
    // Mirror these in the production server/CDN config for FFmpeg WASM to work in production.
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },
})
