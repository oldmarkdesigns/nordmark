import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 8000,
    host: '0.0.0.0', // Bind to all interfaces - works with iPhone hotspot
    strictPort: false,
    open: false,
  },
  preview: {
    port: 8000,
    host: '0.0.0.0',
    strictPort: false,
  },
})
