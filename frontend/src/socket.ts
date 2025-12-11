// src/socket.ts

import { io } from 'socket.io-client';

// Ambil URL API dari environment variable
const URL = import.meta.env.VITE_API_URL; // http://192.168.56.101:4001

// Buat instance Socket.IO
export const socket = io(URL, {
  // Opsi: Socket hanya akan terhubung saat dipanggil (manual)
  autoConnect: false, 
  // Opsi: Tidak menggunakan transport lama, hanya websocket
  transports: ['websocket'], 
});