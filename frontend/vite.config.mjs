import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  // Task D2: assets are referenced from the site root, so the app must be
  // served from the root of its host (e.g. https://example.netlify.app/).
  base: '/',
  resolve: {
    alias: {
      // Task D2: ESM-safe and cross-platform (no CommonJS `require`, no
      // hand-built path separators), so it resolves the same on Windows/macOS/Linux
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  // Task D2: serve the production build on 5173, the origin the backend's
  // CORS_ORIGIN allows; --strictPort fails loudly instead of switching ports
  preview: {
    port: 5173,
    strictPort: true
  }
})
