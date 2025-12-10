import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// IP Backend Kamu
const API_URL = 'http://192.168.56.101:4001';

interface Service {
  id: number;
  name: string;
  description: string;
}

interface Ticket {
  queueNumber: string;
  serviceId: number;
  clientName: string;
  timeRegistered: string;
}

export default function Kiosk() {
  const navigate = useNavigate();
  
  // State Data
  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [clientName, setClientName] = useState('');
  
  // State UI
  const [loading, setLoading] = useState(false);
  const [ticket, setTicket] = useState<Ticket | null>(null);

  // 1. Ambil Data Poli saat Halaman Dibuka
  useEffect(() => {
    axios.get(`${API_URL}/services`)
      .then(res => {
        setServices(res.data);
      })
      .catch(err => {
        console.error("Gagal ambil data poli:", err);
        alert("Gagal terhubung ke server backend!");
      });
  }, []);

  // 2. Fungsi Submit (Daftar Antrian)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !clientName) return;

    setLoading(true);
    try {
      // Tembak API POST /queues
      const res = await axios.post(`${API_URL}/queues`, {
        serviceId: selectedService,
        clientName: clientName
      });

      // Sukses! Tampilkan Tiket
      setTicket(res.data);
      
    } catch (error) {
      console.error(error);
      alert("Gagal mengambil antrian.");
    } finally {
      setLoading(false);
    }
  };

  // 3. Fungsi Reset (Untuk pasien berikutnya)
  const handleReset = () => {
    setTicket(null);
    setClientName('');
    setSelectedService(null);
  };

  // === TAMPILAN TIKET SUKSES (Modal) ===
  if (ticket) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-green-50 p-6">
        <div className="bg-white p-8 rounded-2xl shadow-2xl text-center max-w-md w-full border-t-8 border-green-500">
          <h2 className="text-2xl font-bold text-gray-600 mb-2">Nomor Antrian Anda</h2>
          <div className="text-6xl font-black text-gray-800 my-6 tracking-widest">
            {ticket.queueNumber}
          </div>
          <p className="text-lg text-gray-500 mb-8">
            Halo, <span className="font-bold text-gray-800">{ticket.clientName}</span>.<br/>
            Silakan tunggu panggilan.
          </p>
          
          <button 
            onClick={handleReset}
            className="w-full py-4 bg-green-600 text-white font-bold rounded-xl text-xl hover:bg-green-700 transition shadow-lg"
          >
            Selesai / Cetak
          </button>
        </div>
      </div>
    );
  }

  // === TAMPILAN FORMULIR ===
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <div className="bg-blue-700 text-white p-6 shadow-md flex justify-between items-center">
        <h1 className="text-2xl font-bold">Kiosk Pendaftaran</h1>
        <button onClick={() => navigate('/')} className="text-sm bg-blue-800 px-3 py-1 rounded hover:bg-blue-900">
          Kembali ke Menu
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-2xl">
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Pilih Poli */}
            <div>
              <label className="block text-gray-700 font-bold mb-4 text-xl">1. Pilih Layanan Poli</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {services.map(service => (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => setSelectedService(service.id)}
                    className={`p-6 rounded-xl border-2 text-left transition-all ${
                      selectedService === service.id 
                        ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-400' 
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="text-xl font-bold text-gray-800">{service.name}</div>
                    <div className="text-gray-500 text-sm mt-1">{service.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Input Nama */}
            <div>
              <label className="block text-gray-700 font-bold mb-4 text-xl">2. Masukkan Nama Anda</label>
              <input 
                type="text" 
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Contoh: Budi Santoso"
                className="w-full p-5 border border-gray-300 rounded-xl text-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                required
              />
            </div>

            {/* Tombol Submit */}
            <button 
              type="submit" 
              disabled={!selectedService || !clientName || loading}
              className={`w-full py-5 rounded-xl text-2xl font-bold text-white shadow-lg transition-transform transform active:scale-95 ${
                (!selectedService || !clientName) 
                  ? 'bg-gray-300 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {loading ? 'Sedang Memproses...' : 'AMBIL ANTRIAN'}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}