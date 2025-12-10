import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,       // WAJIB: Agar bisa diakses IP 192.168.x.x
    port: 5173,       // Port default Vite
    strictPort: true,
    watch: {
      usePolling: true, // WAJIB: Agar hot-reload jalan di VM
    }
  }
})