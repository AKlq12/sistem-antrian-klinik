import { useState, useEffect } from 'react';
import keycloak from '../keycloak';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { socket } from '../socket'; // Import Socket untuk Live Logs

const API_URL = 'http://192.168.56.101:4001';

interface LogItem {
  time: string;
  message: string;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  
  // State untuk Form Tambah Poli
  const [poliName, setPoliName] = useState('');
  const [poliDesc, setPoliDesc] = useState('');
  const [loading, setLoading] = useState(false);

  // State untuk Live Logs
  const [logs, setLogs] = useState<LogItem[]>([]);

  useEffect(() => {
    // Listener WebSocket untuk Log Aktivitas
    const handleUpdate = (data: any) => {
      const newLog = {
        time: new Date().toLocaleTimeString(),
        message: `Antrian ${data.queueNumber} (${data.clientName}) status berubah jadi: ${data.status}`
      };
      // Tambahkan ke atas list (unshift logic)
      setLogs(prev => [newLog, ...prev].slice(0, 20)); // Simpan 20 log terakhir saja
    };

    socket.on('queue_updated', handleUpdate);
    return () => { socket.off('queue_updated', handleUpdate); };
  }, []);

  // Fungsi Tambah Poli
  const handleAddPoli = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API_URL}/services`, {
        name: poliName,
        description: poliDesc,
        isActive: true
      });
      alert("✅ Poli berhasil ditambahkan!");
      setPoliName('');
      setPoliDesc('');
    } catch (error) {
      alert("❌ Gagal menambah poli.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 bg-gray-100 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-blue-900">⚙️ Admin Control Panel</h1>
        <div className="space-x-4">
           <button onClick={() => navigate('/')} className="text-blue-600 underline font-bold">Menu Utama</button>
           <button 
             onClick={() => keycloak.logout({ redirectUri: 'http://192.168.56.101:5173/' })} 
             className="text-red-600 underline font-bold"
           >
             Logout
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* KIRI: Manajemen Poli & Keycloak */}
        <div className="space-y-8">
          {/* Form Tambah Poli */}
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-xl font-bold mb-4 border-b pb-2">🏥 Tambah Layanan Baru</h2>
            <form onSubmit={handleAddPoli} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700">Nama Poli</label>
                <input 
                  type="text" 
                  value={poliName}
                  onChange={e => setPoliName(e.target.value)}
                  className="w-full p-2 border rounded" 
                  placeholder="Contoh: Poli Mata" required 
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700">Deskripsi</label>
                <input 
                  type="text" 
                  value={poliDesc}
                  onChange={e => setPoliDesc(e.target.value)}
                  className="w-full p-2 border rounded" 
                  placeholder="Keterangan singkat" required 
                />
              </div>
              <button disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 font-bold">
                {loading ? 'Menyimpan...' : 'Simpan Layanan'}
              </button>
            </form>
          </div>

          {/* Konfigurasi Keycloak */}
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-xl font-bold mb-4 border-b pb-2">🔐 Konfigurasi Keamanan</h2>
            <p className="text-gray-600 mb-4 text-sm">
              Pengaturan User, Role, dan Client dilakukan melalui Keycloak Admin Console.
            </p>
            <a 
              href="http://192.168.56.101:8080/admin/master/console/" 
              target="_blank" 
              className="block w-full text-center bg-purple-600 text-white py-2 rounded hover:bg-purple-700 font-bold"
            >
              Buka Keycloak Console ↗
            </a>
          </div>
        </div>

        {/* KANAN: Live Logs */}
        <div className="bg-white p-6 rounded-xl shadow-md h-fit">
          <h2 className="text-xl font-bold mb-4 border-b pb-2 flex justify-between items-center">
            <span>📡 Live Activity Logs</span>
            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full animate-pulse">Realtime</span>
          </h2>
          <div className="bg-gray-900 text-green-400 p-4 rounded-lg h-96 overflow-y-auto font-mono text-sm">
            {logs.length === 0 && <p className="text-gray-500 italic">Menunggu aktivitas...</p>}
            {logs.map((log, index) => (
              <div key={index} className="mb-2 border-b border-gray-800 pb-1">
                <span className="text-gray-500">[{log.time}]</span> {log.message}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}