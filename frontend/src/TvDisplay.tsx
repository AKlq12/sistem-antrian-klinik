import { useEffect, useState } from 'react';
import { socket } from './socket';

interface Queue {
  id: number;
  queueNumber: string;
  status: string;
  service?: {
    name: string;
  };
}

export default function TvDisplay() {
  const [currentQueue, setCurrentQueue] = useState<Queue | null>(null);
  // Tambahkan State khusus untuk status koneksi
  const [isConnected, setIsConnected] = useState(socket.connected);

  useEffect(() => {
    // 1. Pantau Status Koneksi (Connect/Disconnect)
    function onConnect() {
      console.log("Socket Terhubung! ID:", socket.id);
      setIsConnected(true); // Ubah state jadi TRUE -> Layar akan re-render
    }

    function onDisconnect() {
      console.log("Socket Terputus.");
      setIsConnected(false); // Ubah state jadi FALSE
    }

    // 2. Pantau Data Antrian
    function onQueueUpdated(data: Queue) {
      console.log("Data masuk:", data);
      if (data.status === 'Calling') {
        setCurrentQueue(data);
      }
    }

    // === TAMBAHKAN LOGIKA AUDIO DISINI ===
        try {
          const audio = new Audio('/bell.mp3'); // Mengambil dari folder public
          audio.play().catch(err => console.log("Gagal play audio (browser butuh interaksi user dulu):", err));
        } catch (e) {
          console.error("Audio error", e);
        }

    // Pasang Event Listener
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('queue_updated', onQueueUpdated);

    // Bersihkan listener saat halaman ditutup (PENTING untuk StrictMode)
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('queue_updated', onQueueUpdated);
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
      <h1 className="text-4xl font-bold mb-10 tracking-widest">ANTRIAN KLINIK</h1>

      {currentQueue ? (
        <div className="bg-white text-gray-900 p-10 rounded-xl shadow-2xl text-center w-full max-w-2xl transform transition-all scale-100">
          <p className="text-3xl uppercase font-semibold text-gray-500 mb-4">
            {currentQueue.service?.name || 'Poli'}
          </p>
          <div className="text-9xl font-bold text-blue-600 mb-6 font-mono">
            {currentQueue.queueNumber}
          </div>
          <div className="bg-green-500 text-white text-2xl py-2 px-6 rounded-full inline-block animate-pulse shadow-lg">
            SILAKAN MASUK
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-10 border-2 border-gray-700 border-dashed rounded-xl">
          <p className="text-2xl text-gray-400 animate-pulse">Menunggu panggilan...</p>
        </div>
      )}
      
      {/* Indikator Koneksi di Pojok Kanan Bawah */}
      <div className={`fixed bottom-4 right-4 px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 ${isConnected ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
        <span className={`h-3 w-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></span>
        {isConnected ? "Sistem Terhubung" : "Sistem Terputus"}
      </div>
    </div>
  );
}