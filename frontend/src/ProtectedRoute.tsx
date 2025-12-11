// src/ProtectedRoute.tsx

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useKeycloak } from './AuthContext';

// === PERBAIKAN DISINI ===
interface ProtectedRouteProps {
  // Ganti JSX.Element menjadi React.ReactNode
  // ReactNode lebih aman karena mencakup null, string, array, dll.
  children: React.ReactNode; 
  roles?: string[]; 
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, roles }) => {
  const { authenticated, roles: userRoles, initialized } = useKeycloak();

  // 1. Loading State
  if (!initialized) {
    return <div className="flex h-screen items-center justify-center">Memeriksa Sesi Login...</div>;
  }

  // 2. Belum Login -> Redirect ke Menu Utama
  if (!authenticated) {
    return <Navigate to="/" replace />;
  }

  // 3. Cek Role (Jika diperlukan)
  if (roles && roles.length > 0) {
    const hasRole = roles.some((role) => userRoles.includes(role));

    if (!hasRole) {
      return (
        <div className="flex h-screen flex-col items-center justify-center text-red-600 gap-4 p-4 text-center">
          <h1 className="text-3xl font-bold">403 - Akses Ditolak</h1>
          <p>Anda tidak memiliki izin ({roles.join(', ')}) untuk mengakses halaman ini.</p>
          <a href="/" className="px-4 py-2 bg-gray-200 rounded text-black hover:bg-gray-300">Kembali ke Menu</a>
        </div>
      );
    }
  }

  // 4. Render halaman anak
  // Kita bungkus dengan fragment (<>) untuk memastikan return value valid
  return <>{children}</>;
};

export default ProtectedRoute;