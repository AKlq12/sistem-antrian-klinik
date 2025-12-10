import { io } from 'socket.io-client';

const BACKEND_URL = 'http://192.168.56.101:4001';

export const socket = io(BACKEND_URL, {
  // HAPUS 'polling'. Kita paksa cuma pakai websocket.
  transports: ['polling','websocket'], 
  
  // Pastikan ini dimatikan/dihapus (sesuai settingan backend tadi)
  // withCredentials: true, 
});