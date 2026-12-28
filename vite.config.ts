import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  // Where the dev server sends API calls. The backend listens on 8000 by default.
  const target = loadEnv(mode, process.cwd(), '').API_PROXY_TARGET || 'http://localhost:8000'

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        // /auth/* is both an API prefix and a set of pages (/auth/reset-password…):
        // opening an address loads the app, everything else goes to the backend.
        '/auth': {
          target,
          bypass: (req) => (req.headers.accept?.includes('text/html') ? '/index.html' : undefined)
        },
        '/api/v1': target,
        '/translate': target
      }
    }
  }
})
