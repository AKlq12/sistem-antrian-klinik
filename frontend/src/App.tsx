// src/App.tsx

import React from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useKeycloak } from './AuthContext'; // Import Hook Keycloak

// Import Halaman
import TvDisplay from './TvDisplay';
import Kiosk from './Kiosk';
import AdminDashboard from './pages/AdminDashboard'; 
import ManagerDashboard from './pages/ManagerDashboard'; 
import DoctorDashboard from './pages/DoctorDashboard';
import Register from './pages/Register'; // <--- Pastikan file ini ada
import ProtectedRoute from './ProtectedRoute';

// --- KOMPONEN MENU UTAMA ---
function Menu() {
  const navigate = useNavigate();
  const { login, authenticated, logout, roles, username } = useKeycloak();

  // Fungsi pembantu: Navigasi Cerdas
  const handleAuthNavigation = (path: string) => {
    if (authenticated) {
      navigate(path);
    } else {
      login(); 
    }
  };

  // Fungsi Logout dengan Catatan Log
  const handleLogout = async () => {
    if (authenticated) {
        try {
            // Catat log logout ke backend sebelum token dihapus
            await axios.post(`${import.meta.env.VITE_API_URL}/logs`, {
                username: username || 'User',
                action: 'LOGOUT'
            });
        } catch (e) {
            console.error("Gagal kirim log logout", e);
        }
        logout();
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 font-sans p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md text-center">
        <h1 className="text-3xl font-extrabold text-blue-900 mb-2">Sistem Antrian RS</h1>
        <p className="text-gray-500 mb-8">Silakan pilih menu di bawah ini</p>
        
        {/* STATUS LOGIN */}
        {authenticated && (
           <div className="mb-6 p-3 bg-blue-50 text-blue-800 rounded-lg text-sm">
              Halo, <strong>{username}</strong> ({roles.join(', ')})
              <button onClick={handleLogout} className="ml-4 text-red-600 underline font-bold">Logout</button>
           </div>
        )}

        <div className="space-y-4">
          {/* === AREA PUBLIK === */}
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider text-left pl-2">Area Pasien</p>
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => navigate('/tv')} 
              className="p-4 bg-gray-800 hover:bg-gray-700 text-white rounded-xl shadow transition transform hover:scale-105 flex flex-col items-center justify-center"
            >
              <span className="text-2xl mb-2">📺</span>
              <span className="font-bold text-sm">TV Display</span>
            </button>
            
            <button 
              onClick={() => navigate('/kiosk')} 
              className="p-4 bg-gray-800 hover:bg-gray-700 text-white rounded-xl shadow transition transform hover:scale-105 flex flex-col items-center justify-center"
            >
              <span className="text-2xl mb-2">📱</span>
              <span className="font-bold text-sm">Kiosk</span>
            </button>
          </div>
          
          <div className="h-px bg-gray-200 my-4"></div>
          
          {/* === AREA STAFF === */}
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider text-left pl-2">Area Staff (Login)</p>
          
          {/* TOMBOL DOKTER */}
          <button 
            onClick={() => handleAuthNavigation('/doctor')} 
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow transition flex items-center justify-center gap-3"
          >
            <span>👨‍⚕️</span> Masuk Dashboard Dokter
          </button>

          {/* TOMBOL MANAGER */}
          <button 
            onClick={() => handleAuthNavigation('/manager')} 
            className="w-full py-3 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold shadow transition flex items-center justify-center gap-3"
          >
            <span>📊</span> Masuk Dashboard Manager
          </button>

          {/* TOMBOL ADMIN */}
          <button 
            onClick={() => handleAuthNavigation('/admin-panel')} 
            className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold shadow transition flex items-center justify-center gap-3"
          >
            <span>⚙️</span> Masuk Admin Panel
          </button>

          {/* TOMBOL REGISTER (BARU) */}
          <div className="pt-2">
             <button onClick={() => navigate('/register')} className="text-sm text-gray-500 hover:text-blue-600 underline">
                Buat Akun Baru (Register)
             </button>
          </div>

        </div>
      </div>
      
      <div className="mt-8 text-gray-400 text-xs">
        v1.1.0 - Connected to: {import.meta.env.VITE_API_URL}
      </div>
    </div>
  );
}

// --- APP ROUTING ---
function App() {
  const { authenticated, username } = useKeycloak();
  const hasLogged = React.useRef(false);

  // EFECT: Catat Log Login saat user berhasil masuk
  React.useEffect(() => {
     if (authenticated && username && !hasLogged.current) {
        axios.post(`${import.meta.env.VITE_API_URL}/logs`, {
            username: username,
            action: 'LOGIN'
        }).catch(err => console.error("Gagal log login", err));
        hasLogged.current = true;
     }
  }, [authenticated, username]);

  return (
    <Routes>
        <Route path="/" element={<Menu />} />
        
        {/* PUBLIC ROUTES */}
        <Route path="/tv" element={<TvDisplay />} />
        <Route path="/kiosk" element={<Kiosk />} />
        <Route path="/register" element={<Register />} /> {/* Route Register */}
        
        {/* PROTECTED ROUTES */}
        <Route 
          path="/doctor" 
          element={
            <ProtectedRoute roles={['dokter', 'admin']}>
              <DoctorDashboard /> 
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/manager" 
          element={
            <ProtectedRoute roles={['manager', 'admin']}>
              <ManagerDashboard />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/admin-panel" 
          element={
            <ProtectedRoute roles={['admin']}>
               <AdminDashboard />
            </ProtectedRoute>
          } 
        />
    </Routes>
  );
}

export default App;