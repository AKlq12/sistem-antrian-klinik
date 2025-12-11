// src/TvDisplay.tsx

import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { socket } from './socket';

const API_URL = import.meta.env.VITE_API_URL;

interface Queue {
  id: number;
  queueNumber: string;
  clientName: string;
  status: string;
  service?: {
    name: string;
  };
}

export default function TvDisplay() {
  const [currentQueue, setCurrentQueue] = useState<Queue | null>(null);
  const [isConnected, setIsConnected] = useState(socket.connected);

  // Ref untuk melacak ID terakhir yang SUDAH dibacakan agar tidak spam
  const lastAnnouncedId = useRef<number | null>(null);

  // --- FUNGSI SUARA (TTS) ---
  const playVoice = (queue: Queue) => {
    // Cek apakah antrian ini sudah pernah dibacakan di sesi ini?
    // Jika ID-nya sama dengan yang terakhir, jangan baca lagi (opsional, tapi bagus)
    
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop suara sebelumnya

      const text = `Nomor Antrian, ${queue.queueNumber}. Atas nama, ${queue.clientName}. Silakan menuju, ${queue.service?.name || 'Poli'}.`;
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID'; 
      utterance.rate = 0.85; // Sedikit lebih lambat biar jelas
      
      window.speechSynthesis.speak(utterance);
      
      // Simpan ID ini sebagai "sudah dibacakan"
      lastAnnouncedId.current = queue.id;
    }
  };

  // --- 1. INITIAL LOAD (Visual Saja, Tanpa Suara) ---
  const fetchCurrentStatus = async () => {
    try {
      const res = await axios.get(`${API_URL}/queues`);
      // Cari status Calling
      const calling = res.data.find((q: Queue) => q.status === 'Calling');
      
      if (calling) {
        setCurrentQueue(calling);
        // PENTING: Kita update ref, TAPI KITA TIDAK PANGGIL playVoice() disini.
        // Jadi pas refresh, dia cuma tampil visual, diam saja.
        lastAnnouncedId.current = calling.id; 
      } else {
        setCurrentQueue(null);
      }
    } catch (error) {
      console.error("Gagal ambil data awal:", error);
    }
  };

  useEffect(() => {
    fetchCurrentStatus();
    socket.connect();

    function onConnect() {
      console.log("Socket Terhubung! ID:", socket.id);
      setIsConnected(true);
    }

    function onDisconnect() {
      console.log("Socket Terputus.");
      setIsConnected(false);
    }

    // --- 2. SOCKET UPDATE (Visual + Suara) ---
    function onQueueUpdated(data: Queue) {
      console.log("Data masuk via Socket:", data);

      if (data.status === 'Calling') {
        setCurrentQueue(data);
        // Karena ini dari Socket (Realtime event), KITA MAINKAN SUARA
        playVoice(data);
      } 
      else if (data.status === 'Completed' || data.status === 'Skipped') {
        // Jika antrian yang sedang tampil diselesaikan dokter
        setCurrentQueue(prev => {
            // Hapus layar hanya jika ID-nya cocok
            if (prev && prev.id === data.id) return null;
            return prev;
        });
      }
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('queueUpdate', onQueueUpdated);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('queueUpdate', onQueueUpdated);
      socket.disconnect();
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white relative overflow-hidden">
      
      {/* Background Decoration */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gray-800 via-gray-900 to-black opacity-80 z-0"></div>

      {/* Tombol Interaksi Awal (Supaya browser mengizinkan suara) */}
      <div 
        className="absolute top-0 w-full p-2 text-center text-xs text-gray-500 bg-gray-800 bg-opacity-50 cursor-pointer z-50 hover:bg-gray-700 transition"
        onClick={() => window.speechSynthesis.resume()}
      >
         ⚠️ Klik di sini jika suara TTS tidak keluar otomatis
      </div>

      <div className="z-10 text-center w-full max-w-5xl px-4">
        <h1 className="text-4xl md:text-6xl font-bold mb-12 tracking-widest text-blue-500 drop-shadow-lg">
          ANTRIAN KLINIK
        </h1>

        {currentQueue ? (
          <div className="bg-white text-gray-900 p-8 md:p-12 rounded-3xl shadow-[0_0_80px_rgba(37,99,235,0.6)] text-center border-8 border-blue-600 animate-in fade-in zoom-in duration-300">
            
            <p className="text-3xl md:text-4xl uppercase font-bold text-gray-500 mb-6 tracking-wide">
              {currentQueue.service?.name || 'Poli Umum'}
            </p>
            
            <div className="text-[8rem] md:text-[13rem] leading-none font-black text-blue-800 mb-8 font-mono tracking-tighter">
              {currentQueue.queueNumber}
            </div>
            
            <p className="text-3xl md:text-5xl font-bold text-gray-800 mb-10 truncate max-w-3xl mx-auto">
               {currentQueue.clientName}
            </p>

            <div className="bg-green-600 text-white text-2xl md:text-4xl font-bold py-4 px-16 rounded-full inline-block animate-pulse shadow-xl">
              SILAKAN MASUK
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-20 border-4 border-gray-700 border-dashed rounded-3xl opacity-30">
            <p className="text-4xl text-gray-400 font-light animate-pulse">Menunggu panggilan...</p>
          </div>
        )}
      </div>
      
      {/* Indikator Koneksi */}
      <div className={`fixed bottom-6 right-6 px-5 py-2 rounded-full text-sm font-bold flex items-center gap-3 transition-all shadow-lg z-50 ${isConnected ? 'bg-green-900 text-green-300 border border-green-500' : 'bg-red-900 text-red-300 border border-red-500'}`}>
        <span className={`h-3 w-3 rounded-full ${isConnected ? 'bg-green-400 animate-ping' : 'bg-red-500'}`}></span>
        {isConnected ? "Sistem Online" : "Terputus"}
      </div>
    </div>
  );
}