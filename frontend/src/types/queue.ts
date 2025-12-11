// src/types/queue.ts (Contoh)
export type QueueStatus = 'Waiting' | 'Calling' | 'Completed' | 'Skipped';

export interface QueueItem {
    id: number;
    queueNumber: string;
    clientName: string;
    status: QueueStatus;
    service: { id: number; name: string }; // Tambahkan ID service
    timeRegistered: string;
    timeCalled: string | null;
}