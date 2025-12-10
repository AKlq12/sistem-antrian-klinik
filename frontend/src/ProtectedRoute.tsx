import { useEffect, useRef, useState } from 'react';
import keycloak from './keycloak';

interface Props {
  children: React.ReactNode;
  roles?: string[];
}

const ProtectedRoute = ({ children, roles }: Props) => {
  const isRun = useRef(false);
  const [isLoggedIn, setIsLoggedIn] = useState(keycloak.authenticated || false);

  useEffect(() => {
    // 1. CEK STATUS: Apakah Keycloak sudah aktif sebelumnya?
    // Jika sudah initialized, kita tidak perlu panggil init() lagi.
    if (keycloak.didInitialize) {
      setIsLoggedIn(keycloak.authenticated || false);
      return;
    }

    // 2. CEK STRICT MODE: Agar tidak jalan 2x di development
    if (isRun.current) return;
    isRun.current = true;

    console.log("Mencoba inisialisasi Keycloak...");

    // 3. Lakukan Init
    keycloak
      .init({ 
        onLoad: 'login-required',
        // Tambahkan ini biar URL tidak kotor dengan hash fragment
        checkLoginIframe: false 
      })
      .then((authenticated) => {
        console.log("Keycloak Init Sukses. Auth:", authenticated);
        setIsLoggedIn(authenticated);
      })
      .catch((error) => {
        console.error("Gagal Init Keycloak:", error);
        // Jangan alert jika errornya "already initialized" (kadang race condition tetap lolos)
        if (error?.error !== "A 'Keycloak' instance can only be initialized once.") {
             alert("Gagal Login. Cek Console.");
        }
      });
  }, []);

  // --- LOGIKA RENDER ---

  // 1. Sedang Loading (Belum Login & Belum Init Selesai)
  if (!isLoggedIn && !keycloak.didInitialize) {
    return <div className="flex h-screen items-center justify-center text-xl text-gray-500">Sedang memuat login... (Redirecting)</div>;
  }
  
  // 2. Sudah Init tapi Tidak Login (Kasus jarang, karena login-required pasti redirect)
  if (!isLoggedIn) {
      return null; 
  }

  // 3. Cek Role (Jika halaman butuh role khusus)
  if (roles && roles.length > 0) {
    const userRoles = keycloak.realmAccess?.roles || [];
    const hasRole = roles.some((role) => userRoles.includes(role));

    if (!hasRole) {
      return (
        <div className="flex flex-col items-center justify-center h-screen bg-red-100 text-red-800">
          <h1 className="text-3xl font-bold mb-4">AKSES DITOLAK ⛔</h1>
          <p className="text-lg">Anda login sebagai: <strong>{keycloak.tokenParsed?.preferred_username}</strong></p>
          <p className="mb-6">Halaman ini khusus untuk role: <strong>{roles.join(', ')}</strong></p>
          
          <div className="flex gap-4">
              <button onClick={() => window.location.href = '/'} className="bg-gray-600 text-white px-4 py-2 rounded shadow">
                Kembali ke Menu
              </button>
              <button onClick={() => keycloak.logout({ redirectUri: 'http://192.168.56.101:5173/' })} className="bg-red-600 text-white px-4 py-2 rounded shadow">
                Logout & Ganti Akun
              </button>
          </div>
        </div>
      );
    }
  }

  // 4. Lolos Seleksi -> Tampilkan Halaman
  return <>{children}</>;
};

export default ProtectedRoute;