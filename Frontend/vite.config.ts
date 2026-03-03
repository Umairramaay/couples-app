import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: [
      'cyan-windows-go.loca.lt',
      'localhost',
      '127.0.0.1',
    ],
  },
})
