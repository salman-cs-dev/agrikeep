import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    // Lets the dev server accept requests tunneled through a Cloudflare
    // quick tunnel (random *.trycloudflare.com subdomain each run) for
    // testing on a phone before the app is deployed.
    allowedHosts: ['.trycloudflare.com'],
    // Proxy API calls to the backend so cookies (session) work same-origin
    // in local development (frontend 5173 ↔ backend 4002).
    proxy: {
      '/api': {
        target: 'http://localhost:4002',
        changeOrigin: true,
      },
    },
  },
})
