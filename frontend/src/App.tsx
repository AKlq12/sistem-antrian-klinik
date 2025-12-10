import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import TvDisplay from './TvDisplay';
import Kiosk from './Kiosk';
import Admin from './Admin'; // Ini halaman Dokter Panggil Pasien
import AdminDashboard from './pages/AdminDashboard'; // Halaman Admin Config
import ManagerDashboard from './pages/ManagerDashboard'; // Halaman Manager Laporan
import ProtectedRoute from './ProtectedRoute'; // Import Satpam

function Menu() {
  return (
    <div className="flex flex-col items-center justify-center h-screen gap-6 bg-gray-100">
      <h1 className="text-3xl font-bold text-gray-800">Sistem Antrian RS</h1>
      <div className="grid grid-cols-1 gap-4 w-64">
        {/* Public Access */}
        <Link to="/tv" className="px-6 py-3 bg-gray-600 text-white rounded text-center">📺 Layar TV (Public)</Link>
        <Link to="/kiosk" className="px-6 py-3 bg-gray-600 text-white rounded text-center">📱 Kiosk (Public)</Link>
        
        {/* Restricted Access */}
        <div className="h-px bg-gray-300 my-2"></div>
        
        <Link to="/doctor" className="px-6 py-3 bg-blue-600 text-white rounded text-center font-bold">👨‍⚕️ Login Dokter</Link>
        <Link to="/admin-panel" className="px-6 py-3 bg-purple-600 text-white rounded text-center font-bold">⚙️ Login Admin</Link>
        <Link to="/manager" className="px-6 py-3 bg-green-600 text-white rounded text-center font-bold">📊 Login Manager</Link>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Menu />} />
        
        {/* PUBLIC ROUTES */}
        <Route path="/tv" element={<TvDisplay />} />
        <Route path="/kiosk" element={<Kiosk />} />
        
        {/* PROTECTED ROUTES */}
        
        {/* 1. Dokter / Staff (Panggil Pasien) */}
        {/* Kita pakai file Admin.tsx yang lama, tapi route-nya /doctor */}
        <Route 
          path="/doctor" 
          element={
            <ProtectedRoute roles={['user', 'admin']}>
              <Admin />
            </ProtectedRoute>
          } 
        />

        {/* 2. Admin (Config System) */}
        <Route 
          path="/admin-panel" 
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />

        {/* 3. Manager (Laporan) */}
        <Route 
          path="/manager" 
          element={
            <ProtectedRoute roles={['manager', 'admin']}>
              <ManagerDashboard />
            </ProtectedRoute>
          } 
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;