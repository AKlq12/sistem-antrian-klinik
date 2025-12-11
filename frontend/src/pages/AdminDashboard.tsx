// src/pages/AdminDashboard.tsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useKeycloak } from '../AuthContext'; 
import { socket } from '../socket'; 

const API_URL = import.meta.env.VITE_API_URL;
const KEYCLOAK_ADMIN_CONSOLE_URL = `${import.meta.env.VITE_KEYCLOAK_URL}/admin/master/console/`;

// Interface untuk Live Logs (Socket)
interface LiveLogItem {
    time: string;
    message: string;
}

// Interface untuk System Logs (Database)
interface SystemLogItem {
    id: number;
    action: string;
    username: string;
    details: string;
    timestamp: string;
}

export default function AdminDashboard() {
    const navigate = useNavigate();
    const { authenticated, token, roles, logout } = useKeycloak(); 
    const isAdmin = roles.includes('admin'); 
    
    // State Form Poli
    const [poliName, setPoliName] = useState('');
    const [poliDesc, setPoliDesc] = useState('');
    const [loadingPoli, setLoadingPoli] = useState(false);
    
    // State Logs
    const [liveLogs, setLiveLogs] = useState<LiveLogItem[]>([]);
    const [systemLogs, setSystemLogs] = useState<SystemLogItem[]>([]);

    // --- 1. FETCH SYSTEM LOGS (Database) ---
    const fetchSystemLogs = async () => {
        if (!token) return;
        try {
            const res = await axios.get(`${API_URL}/logs`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSystemLogs(res.data);
        } catch (e) {
            console.error("Gagal ambil system logs", e);
        }
    };

    useEffect(() => {
        if (!authenticated) return; 

        // Load System Logs pertama kali
        fetchSystemLogs();
        // Set interval refresh setiap 10 detik (opsional)
        const interval = setInterval(fetchSystemLogs, 10000);

        // --- 2. WEBSOCKET LISTENER (Live Logs) ---
        const handleQueueUpdate = (data: any) => {
            let message;
            if (data.status === 'Waiting') {
                message = `[NEW] Pasien ${data.clientName} -> ${data.service?.name}`;
            } else {
                message = `[UPDATE] ${data.queueNumber} status: ${data.status}`;
            }

            const newLog = {
                time: new Date().toLocaleTimeString(),
                message: message
            };
            setLiveLogs(prev => [newLog, ...prev].slice(0, 20)); 
            
            // Refresh system logs juga jika ada aktivitas
            fetchSystemLogs();
        };

        socket.on('queueUpdate', handleQueueUpdate);
        socket.connect(); 

        return () => { 
            socket.off('queueUpdate', handleQueueUpdate); 
            socket.disconnect();
            clearInterval(interval);
        };
    }, [authenticated, token]);


    // --- 3. FUNGSI TAMBAH POLI ---
    const handleAddPoli = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token || !isAdmin) {
             alert("Hanya admin yang boleh menambah poli.");
             return;
        }

        setLoadingPoli(true);
        try {
            await axios.post(`${API_URL}/services`, {
                name: poliName,
                description: poliDesc,
                isActive: true
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("✅ Poli berhasil ditambahkan!");
            setPoliName('');
            setPoliDesc('');
        } catch (error) {
            alert("❌ Gagal menambah poli.");
            console.error(error);
        } finally {
            setLoadingPoli(false);
        }
    };

    if (!authenticated) return <div className="p-8 text-center">Akses Ditolak.</div>;

    return (
        <div className="p-6 bg-gray-100 min-h-screen font-sans">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">⚙️ Admin Control Panel</h1>
                    <p className="text-sm text-gray-500 mt-1">Kelola Layanan, User, dan Log Sistem</p>
                </div>
                <div className="flex gap-4 mt-4 md:mt-0">
                    <button onClick={() => navigate('/')} className="text-gray-500 hover:text-blue-600 font-medium">Menu Utama</button>
                    <button onClick={() => logout()} className="bg-red-50 text-red-600 px-4 py-2 rounded-lg font-bold hover:bg-red-100">Logout</button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* KOLOM KIRI: Manage Poli & Config */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Add Poli */}
                    <div className="bg-white p-6 rounded-2xl shadow border border-blue-100">
                        <h2 className="text-lg font-bold mb-4 text-blue-800 border-b pb-2">🏥 Tambah Poli/Layanan</h2>
                        <form onSubmit={handleAddPoli} className="space-y-3">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase">Nama Poli</label>
                                <input type="text" value={poliName} onChange={e => setPoliName(e.target.value)} className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Cth: Poli Gigi" required />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase">Deskripsi</label>
                                <input type="text" value={poliDesc} onChange={e => setPoliDesc(e.target.value)} className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Keterangan singkat" required />
                            </div>
                            <button disabled={loadingPoli || !isAdmin} className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition disabled:bg-gray-300">
                                {loadingPoli ? 'Menyimpan...' : 'Simpan Layanan'}
                            </button>
                        </form>
                    </div>

                    {/* Keycloak Link */}
                    <div className="bg-white p-6 rounded-2xl shadow border border-purple-100">
                        <h2 className="text-lg font-bold mb-2 text-purple-800">🔐 User Management</h2>
                        <p className="text-xs text-gray-500 mb-4">Kelola User & Role via Keycloak</p>
                        <a href={KEYCLOAK_ADMIN_CONSOLE_URL} target="_blank" className="block w-full text-center bg-purple-600 text-white py-3 rounded-lg font-bold hover:bg-purple-700 transition">
                             Buka Keycloak Console ↗
                        </a>
                    </div>
                </div>

                {/* KOLOM TENGAH & KANAN: Logs */}
                <div className="lg:col-span-2 space-y-6">
                    
                    {/* 1. SYSTEM LOGS (Database) - Register/Login/Logout */}
                    <div className="bg-white p-6 rounded-2xl shadow border border-gray-200">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-bold text-gray-800">📜 Audit Trail (System Logs)</h2>
                            <button onClick={fetchSystemLogs} className="text-xs bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded">Refresh</button>
                        </div>
                        <div className="overflow-x-auto h-64 custom-scrollbar">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-500 sticky top-0">
                                    <tr>
                                        <th className="p-3">Waktu</th>
                                        <th className="p-3">User</th>
                                        <th className="p-3">Action</th>
                                        <th className="p-3">Details</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {systemLogs.length === 0 ? (
                                        <tr><td colSpan={4} className="p-4 text-center text-gray-400">Belum ada log sistem.</td></tr>
                                    ) : (
                                        systemLogs.map((log) => (
                                            <tr key={log.id} className="hover:bg-gray-50">
                                                <td className="p-3 text-gray-500 text-xs whitespace-nowrap">
                                                    {new Date(log.timestamp).toLocaleString()}
                                                </td>
                                                <td className="p-3 font-semibold text-gray-700">{log.username}</td>
                                                <td className="p-3">
                                                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                                                        log.action === 'REGISTER' || log.action === 'ACCOUNT_CREATED' ? 'bg-green-100 text-green-700' :
                                                        log.action === 'LOGIN' ? 'bg-blue-100 text-blue-700' :
                                                        log.action === 'LOGOUT' ? 'bg-orange-100 text-orange-700' :
                                                        'bg-gray-100 text-gray-700'
                                                    }`}>
                                                        {log.action}
                                                    </span>
                                                </td>
                                                <td className="p-3 text-gray-500 text-xs">{log.details}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* 2. LIVE QUEUE LOGS (Socket) */}
                    <div className="bg-gray-900 p-6 rounded-2xl shadow border border-gray-800">
                        <h2 className="text-lg font-bold mb-4 text-green-400 flex items-center gap-2">
                            <span className="animate-pulse">●</span> Live Queue Activity
                        </h2>
                        <div className="h-48 overflow-y-auto font-mono text-sm space-y-2 custom-scrollbar pr-2">
                            {liveLogs.length === 0 && <p className="text-gray-600 italic">Menunggu aktivitas antrian...</p>}
                            {liveLogs.map((log, index) => (
                                <div key={index} className="flex gap-3 text-gray-300 border-b border-gray-800 pb-1">
                                    <span className="text-gray-500 text-xs min-w-[80px]">{log.time}</span>
                                    <span>{log.message}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}