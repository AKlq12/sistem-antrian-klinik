// src/hooks/useQueueUpdates.ts (KODE FINAL, Sudah Diperbaiki)

import { useEffect, useState } from 'react';
import { socket } from '../socket'; // Sekarang OK, karena src/socket.ts sudah ada

// Asumsikan struktur data antrian (sesuaikan dengan QueueEntity Anda)
interface QueueItem {
    id: number;
    queueNumber: string;
    clientName: string;
    status: 'Waiting' | 'Calling' | 'Completed' | 'Skipped';
    service: { name: string };
    timeRegistered: string; // Tambahkan field ini jika ada
    // ... field lain
}

// Hook untuk mengambil data dan mendengarkan update real-time
export const useQueueUpdates = (token: string | undefined) => {
    const [queueList, setQueueList] = useState<QueueItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    
    // API URL menggunakan Environment Variable Vite
    const API_URL = import.meta.env.VITE_API_URL; 
    
    // Fungsi untuk mengambil data antrian awal dari REST API
    const fetchQueues = async (authToken: string) => {
        setIsLoading(true);
        
        try {
            const response = await fetch(`${API_URL}/queues`, {
                headers: {
                    'Authorization': `Bearer ${authToken}`, // Wajib kirim token
                },
            });
            
            if (response.status === 401) {
                console.error("Token invalid atau expired.");
                setQueueList([]);
                return;
            }
            
            const data: QueueItem[] = await response.json();
            setQueueList(data);
        } catch (error) {
            console.error("Gagal mengambil data antrian:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchQueues(token); 

            // Hubungkan Socket.IO hanya jika user login
            socket.connect();
            
            // Dengarkan sinyal dari NestJS Gateway
            socket.on('queueUpdate', () => {
                console.log('Sinyal update diterima. Refresh data...');
                // Saat ada update, kita panggil ulang REST API untuk mendapatkan data terbaru
                fetchQueues(token); 
            });
        } else {
            // Jika logout
            setQueueList([]); 
            socket.disconnect();
        }

        // Cleanup function
        return () => {
            socket.off('queueUpdate');
            socket.disconnect();
        };
    }, [token]); // Rerun effect saat token berubah (login/logout)

    return { queueList, isLoading, fetchQueues };
};