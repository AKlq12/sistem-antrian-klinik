// src/pages/Register.tsx

import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL;

export default function Register() {
  const navigate = useNavigate();
  
  // State untuk menampung input user
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    firstname: '',
    lastname: '',
    role: 'dokter', // Default role
  });
  
  const [loading, setLoading] = useState(false);

  // Handle perubahan input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle Submit Form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // === [PERBAIKAN UTAMA DISINI] ===
    // Backend minta 'fullName', tapi form kita punya 'firstname' & 'lastname'.
    // Kita gabungkan dulu sebelum dikirim via Axios.
    const payload = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        fullName: `${formData.firstname} ${formData.lastname}`.trim() // Gabung jadi satu string
    };

    try {
      // Kirim 'payload' (yang sudah rapi), BUKAN 'formData' mentah
      await axios.post(`${API_URL}/users/register`, payload);
      
      alert("✅ Akun berhasil dibuat! Silakan login.");
      navigate('/'); // Kembali ke menu utama
    } catch (error: any) {
      console.error(error);
      
      // Menangani pesan error dari Backend (bisa berupa array atau string)
      const message = error.response?.data?.message;
      if (Array.isArray(message)) {
          alert(`Gagal: \n- ${message.join('\n- ')}`);
      } else {
          alert(message || "Terjadi kesalahan saat membuat akun.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4 font-sans">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-200">
        <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-blue-900">Buat Akun Baru</h2>
            <p className="text-sm text-gray-500">Isi data diri untuk akses sistem klinik</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Username</label>
            <input 
                name="username" 
                type="text"
                required 
                onChange={handleChange} 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                placeholder="Cth: dr_budi"
            />
          </div>
          
          {/* Nama Depan & Belakang */}
          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Nama Depan</label>
                <input 
                    name="firstname" 
                    type="text"
                    required 
                    onChange={handleChange} 
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                    placeholder="Budi"
                />
             </div>
             <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Nama Belakang</label>
                <input 
                    name="lastname" 
                    type="text"
                    required 
                    onChange={handleChange} 
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                    placeholder="Santoso"
                />
             </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Email</label>
            <input 
                type="email" 
                name="email" 
                required 
                onChange={handleChange} 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                placeholder="budi@klinik.com"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Password</label>
            <input 
                type="password" 
                name="password" 
                required 
                onChange={handleChange} 
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                placeholder="••••••••"
            />
          </div>

          {/* Role Selection */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Role (Peran)</label>
            <div className="relative">
                <select 
                    name="role" 
                    onChange={handleChange} 
                    className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none appearance-none cursor-pointer"
                >
                    <option value="dokter">👨‍⚕️ Dokter</option>
                    <option value="manager">📊 Manager</option>
                    <option value="admin">⚙️ Admin IT</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3 mt-4 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition transform active:scale-95 disabled:bg-gray-400 disabled:cursor-not-allowed shadow-lg"
          >
            {loading ? 'Sedang Memproses...' : 'Daftar Sekarang'}
          </button>
        </form>

        <div className="mt-6 border-t pt-4 text-center">
            <button 
                onClick={() => navigate('/')} 
                className="text-sm text-gray-500 hover:text-gray-800 font-medium hover:underline"
            >
               ← Kembali ke Menu Utama
            </button>
        </div>
      </div>
    </div>
  );
}