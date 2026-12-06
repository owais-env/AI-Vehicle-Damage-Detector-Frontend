import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The dev proxy forwards /api to the Express backend on port 8080.
// That means the browser only ever talks to the Vite origin, so you do
// NOT hit CORS errors in development — no backend change needed.
// (For a production build, set VITE_API_BASE_URL and enable CORS on the
// backend instead — see README.md.)
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
