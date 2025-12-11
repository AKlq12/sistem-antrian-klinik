// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,  // Izinkan akses IP
    port: 5174,  // Ganti ke 5174 biar tidak tabrakan
  }
})