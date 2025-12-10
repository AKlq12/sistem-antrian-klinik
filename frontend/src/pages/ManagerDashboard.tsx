import { useState, useEffect } from 'react';
import keycloak from '../keycloak';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { socket } from '../socket'; // Import Socket

const API_URL = 'http://192.168.56.101:4001';

export default function ManagerDashboard() {
  const navigate = useNavigate();
  
  // State Data Realtime
  const [totalPasien, setTotalPasien] = useState(0);
  const [waitingCount, setWaitingCount] = useState(0);

  // Fungsi Hitung Data
  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_URL}/queues`);
      
      // === PERBAIKAN: Pastikan data dianggap Array ===
      // Jika res.data kosong/error, kita pakai [] (array kosong) biar tidak merah
      const dataList = Array.isArray(res.data) ? res.data : []; 
      
      setTotalPasien(dataList.length);
      
      // Sekarang kita filter dari 'dataList' yang sudah pasti array
      // Saya ganti 'q' jadi 'item' supaya editor tidak bingung
      const waiting = dataList.filter((item) => item.status === 'Waiting');
      
      setWaitingCount(waiting.length);
    } catch (error) {
      console.error("Gagal ambil stats:", error);
    }
  };

  useEffect(() => {
    fetchStats();

    // === INI KUNCI REALTIME NYA ===
    socket.on('queue_updated', () => {
      fetchStats(); 
    });

    return () => { socket.off('queue_updated'); };
  }, []);

  return (
    <div className="p-8 bg-gray-50 min-h-screen font-sans">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-3xl font-extrabold text-green-900 tracking-tight">📊 Manager Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Monitoring antrian dan performa server secara realtime</p>
        </div>
        
        {/* TOMBOL LOGOUT */}
        <button 
           onClick={() => keycloak.logout({ redirectUri: 'http://192.168.56.101:5173/' })} 
           className="px-6 py-2 bg-red-50 text-red-600 rounded-lg font-bold hover:bg-red-100 transition-colors border border-red-200"
        >
           Logout
        </button>
      </div>

      {/* KARTU STATISTIK */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Kartu 1 */}
        <div className="bg-white p-6 rounded-xl shadow border-l-4 border-blue-500 transform transition duration-300 hover:scale-105 hover:shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-400 font-bold uppercase text-xs tracking-wider">Total Pasien Hari Ini</h3>
              <p className="text-5xl font-extrabold text-gray-800 mt-2">{totalPasien}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full text-blue-600 text-2xl">👥</div>
          </div>
        </div>

        {/* Kartu 2 */}
        <div className="bg-white p-6 rounded-xl shadow border-l-4 border-yellow-500 transform transition duration-300 hover:scale-105 hover:shadow-xl">
           <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-400 font-bold uppercase text-xs tracking-wider">Sedang Menunggu</h3>
              <p className="text-5xl font-extrabold text-yellow-600 mt-2">{waitingCount}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full text-yellow-600 text-2xl">⏳</div>
          </div>
        </div>

        {/* Kartu 3 */}
        <div className="bg-white p-6 rounded-xl shadow border-l-4 border-green-500 transform transition duration-300 hover:scale-105 hover:shadow-xl">
          <h3 className="text-gray-400 font-bold uppercase text-xs tracking-wider mb-3">Akses Monitoring</h3>
          <div className="space-y-2">
             <a href="http://192.168.56.101:3001" target="_blank" rel="noreferrer" className="flex items-center text-blue-600 hover:text-blue-800 font-bold transition">
                <span className="mr-2">📈</span> Buka Grafana
             </a>
             <a href="http://192.168.56.101:9090" target="_blank" rel="noreferrer" className="flex items-center text-orange-600 hover:text-orange-800 font-bold transition">
                <span className="mr-2">🔥</span> Buka Prometheus
             </a>
          </div>
        </div>
      </div>

      {/* === LIVE CHART GRAFANA === */}
      <div className="bg-white p-6 rounded-xl shadow-lg mb-8 border border-gray-100">
        <div className="flex items-center mb-4">
            <span className="w-2 h-6 bg-green-600 rounded mr-3"></span>
            <h3 className="text-gray-700 font-bold text-lg">Live Server Metric (CPU/RAM)</h3>
        </div>
        
        <div className="w-full bg-gray-50 rounded-lg overflow-hidden border border-gray-200">
            {/* CATATAN PENTING: 
                Jika grafik masih "Refused to connect", Coba ganti port 3000 dibawah menjadi 3001 
            */}
            <iframe 
                src="http://192.168.56.101:3001/d-solo/adkcdbn/chart?orgId=1&from=now-1h&to=now&timezone=browser&panelId=panel-1&__feature.dashboardSceneSolo=true" 
                width="100%" 
                height="350" 
                frameBorder="0"
                title="Grafana Chart"
            ></iframe>
        </div>
      </div>
      
      {/* FOOTER ACTION */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 p-8 rounded-xl shadow-lg text-center text-white">
        <p className="opacity-90 mb-4 text-lg">Ingin melihat analisis performa yang lebih mendalam?</p>
        <button 
            onClick={() => window.open('http://192.168.56.101:3001', '_blank')} 
            className="bg-white text-green-700 px-8 py-3 rounded-full font-bold hover:bg-gray-100 hover:shadow-lg transition transform hover:-translate-y-1"
        >
            Buka Dashboard Lengkap ↗
        </button>
      </div>
    </div>
  );
}