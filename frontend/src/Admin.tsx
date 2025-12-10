import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { socket } from './socket'; // Kita pakai socket biar admin juga realtime

const API_URL = 'http://192.168.56.101:4001';

interface Queue {
  id: number;
  queueNumber: string;
  clientName: string;
  status: 'Waiting' | 'Calling' | 'Completed' | 'Skipped';
  service: {
    name: string;
  };
}

export default function Admin() {
  const navigate = useNavigate();
  const [queues, setQueues] = useState<Queue[]>([]);

  // Fungsi ambil data terbaru dari backend
  const fetchQueues = async () => {
    try {
      const res = await axios.get(`${API_URL}/queues`);
      setQueues(res.data);
    } catch (error) {
      console.error("Gagal ambil data:", error);
    }
  };

  useEffect(() => {
    // 1. Ambil data awal
    fetchQueues();

    // 2. Dengar sinyal WebSocket
    // Kalau ada perubahan (pasien daftar / status berubah), refresh list otomatis
    socket.on('queue_updated', () => {
      fetchQueues();
    });

    return () => {
      socket.off('queue_updated');
    };
  }, []);

  // Fungsi Update Status (Panggil / Selesai)
  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      await axios.patch(`${API_URL}/queues/${id}/status`, { status });
      // Tidak perlu refresh manual, karena socket akan memicu fetchQueues()
    } catch (error) {
      alert("Gagal update status");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <div className="bg-purple-800 text-white p-6 shadow-md flex justify-between items-center">
        <h1 className="text-2xl font-bold">Dashboard Dokter</h1>
        <button onClick={() => navigate('/')} className="text-sm bg-purple-900 px-3 py-1 rounded hover:bg-purple-950">
          Kembali ke Menu
        </button>
      </div>

      <div className="p-6">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-200 text-gray-600 uppercase text-sm">
              <tr>
                <th className="p-4">No. Antrian</th>
                <th className="p-4">Nama Pasien</th>
                <th className="p-4">Poli</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {queues.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-gray-500">Belum ada antrian hari ini.</td>
                </tr>
              ) : (
                queues.map((q) => (
                  <tr key={q.id} className="hover:bg-gray-50">
                    <td className="p-4 font-bold text-lg">{q.queueNumber}</td>
                    <td className="p-4">{q.clientName}</td>
                    <td className="p-4 text-sm text-gray-500">{q.service?.name}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        q.status === 'Waiting' ? 'bg-yellow-100 text-yellow-800' :
                        q.status === 'Calling' ? 'bg-green-100 text-green-800 animate-pulse' :
                        q.status === 'Completed' ? 'bg-gray-200 text-gray-500' : 'bg-red-100 text-red-800'
                      }`}>
                        {q.status}
                      </span>
                    </td>
                    <td className="p-4 flex justify-center gap-2">
                      {q.status !== 'Completed' && (
                        <>
                          {/* Tombol Panggil */}
                          <button
                            onClick={() => handleUpdateStatus(q.id, 'Calling')}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 text-sm font-bold"
                          >
                            📢 Panggil
                          </button>
                          
                          {/* Tombol Selesai */}
                          <button
                            onClick={() => handleUpdateStatus(q.id, 'Completed')}
                            className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 text-sm font-bold"
                          >
                            ✅ Selesai
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}