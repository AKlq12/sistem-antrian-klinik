// src/pages/DoctorDashboard.tsx

import React, { useState } from 'react';
import axios from 'axios';
import { useKeycloak } from '../AuthContext';
import { useQueueUpdates } from '../hooks/useQueueUpdates'; // Hook realtime kita
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL;

export default function DoctorDashboard() {
    const { token, logout, roles } = useKeycloak();
    const navigate = useNavigate();
    
    // Gunakan hook realtime agar data selalu sinkron dengan TV & Kiosk
    const { queueList } = useQueueUpdates(token);
    const [loadingAction, setLoadingAction] = useState(false);

    // --- FILTER DATA ---
    // 1. Pasien yang sedang dipanggil (Status: Calling)
    const currentPatient = queueList.find(q => q.status === 'Calling');
    
    // 2. Pasien yang menunggu (Status: Waiting)
    const waitingList = queueList.filter(q => q.status === 'Waiting');

    // --- LOGIC API ---
    const updateStatus = async (id: number, newStatus: string) => {
        if (!token) return;
        setLoadingAction(true);
        try {
            await axios.patch(
                `${API_URL}/queues/${id}`,
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            // Tidak perlu refresh manual, socket akan otomatis update data
        } catch (error) {
            alert("Gagal update status. Cek koneksi backend.");
            console.error(error);
        } finally {
            setLoadingAction(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
            
            {/* HEADER DOKTER */}
            <header className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <span>👨‍⚕️</span> Dashboard Dokter
                    </h1>
                    <p className="text-sm text-gray-500">
                        Login sebagai: <span className="font-semibold text-blue-600">{roles.join(', ')}</span>
                    </p>
                </div>
                <div className="flex gap-4">
                    <button onClick={() => navigate('/')} className="text-gray-500 hover:text-blue-600 font-medium">
                        Menu Utama
                    </button>
                    <button 
                        onClick={() => logout()} 
                        className="bg-red-50 text-red-600 px-4 py-2 rounded-lg font-bold hover:bg-red-100 transition"
                    >
                        Logout
                    </button>
                </div>
            </header>

            <main className="flex-1 p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* KOLOM KIRI: PASIEN AKTIF (2/3 Layar) */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-2xl shadow-lg border border-blue-100 overflow-hidden h-full flex flex-col">
                        <div className="bg-blue-600 p-4 text-white font-bold text-lg tracking-wide text-center uppercase">
                            Sedang Diperiksa
                        </div>
                        
                        <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
                            {currentPatient ? (
                                <>
                                    <div className="text-gray-500 font-bold uppercase tracking-widest mb-2">Nomor Antrian</div>
                                    <div className="text-9xl font-black text-blue-600 mb-6 font-mono">
                                        {currentPatient.queueNumber}
                                    </div>
                                    <h2 className="text-4xl font-bold text-gray-800 mb-2">{currentPatient.clientName}</h2>
                                    <p className="text-xl text-gray-500 mb-10">Poli: {currentPatient.service?.name}</p>

                                    <div className="flex gap-4 w-full max-w-lg">
                                        {/* TOMBOL CALL AGAIN (Panggil Ulang) */}
                                        <button 
                                            onClick={() => updateStatus(currentPatient.id, 'Calling')}
                                            disabled={loadingAction}
                                            className="flex-1 py-4 bg-yellow-100 text-yellow-700 rounded-xl font-bold hover:bg-yellow-200 transition text-lg flex flex-col items-center gap-1"
                                        >
                                            🔔 Panggil Ulang
                                            <span className="text-xs font-normal opacity-70">(Bunyikan Bell)</span>
                                        </button>

                                        {/* TOMBOL SELESAI */}
                                        <button 
                                            onClick={() => updateStatus(currentPatient.id, 'Completed')}
                                            disabled={loadingAction}
                                            className="flex-[2] py-4 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 shadow-lg transition text-xl transform active:scale-95"
                                        >
                                            ✅ Selesaikan Pasien
                                        </button>
                                    </div>
                                    
                                    <button 
                                        onClick={() => updateStatus(currentPatient.id, 'Skipped')}
                                        className="mt-6 text-red-400 hover:text-red-600 text-sm font-semibold underline"
                                    >
                                        Pasien tidak ada? (Skip)
                                    </button>
                                </>
                            ) : (
                                <div className="text-gray-400 flex flex-col items-center animate-pulse">
                                    <span className="text-6xl mb-4">☕</span>
                                    <p className="text-2xl font-light">Belum ada pasien dipanggil.</p>
                                    <p className="text-sm mt-2">Silakan panggil pasien dari daftar tunggu.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* KOLOM KANAN: DAFTAR TUNGGU (1/3 Layar) */}
                <div className="bg-white rounded-2xl shadow border border-gray-200 flex flex-col h-[80vh]">
                    <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-2xl">
                        <h3 className="font-bold text-gray-700 text-lg">Daftar Tunggu</h3>
                        <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full">
                            {waitingList.length} Orang
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                        {waitingList.length === 0 ? (
                            <div className="text-center text-gray-400 py-10 italic">
                                Tidak ada antrian menunggu.
                            </div>
                        ) : (
                            waitingList.map((q) => (
                                <div key={q.id} className="flex justify-between items-center p-4 border border-gray-100 rounded-xl hover:shadow-md transition bg-white group">
                                    <div>
                                        <div className="font-bold text-xl text-gray-800 font-mono">{q.queueNumber}</div>
                                        <div className="text-sm text-gray-500">{q.clientName}</div>
                                        <div className="text-xs text-blue-400 mt-1">{q.service?.name}</div>
                                    </div>
                                    
                                    <button
                                        onClick={() => {
                                            // Jika ada pasien aktif, selesaikan dulu (Opsional, atau biarkan dokter manual)
                                            if (currentPatient) {
                                                const confirm = window.confirm("Selesaikan pasien saat ini dulu?");
                                                if (confirm) updateStatus(currentPatient.id, 'Completed');
                                                else return;
                                            }
                                            updateStatus(q.id, 'Calling');
                                        }}
                                        disabled={loadingAction}
                                        className="px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg shadow hover:bg-blue-700 transition transform group-hover:-translate-x-1"
                                    >
                                        Panggil 📢
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>

            </main>
        </div>
    );
}