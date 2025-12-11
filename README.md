# 🏥 Sistem Antrian Klinik Terintegrasi (Clinic Queue System)

Sistem manajemen antrian rumah sakit/klinik modern yang terintegrasi dengan **Keycloak** untuk otentikasi, **Socket.io** untuk pembaruan realtime, dan **NestJS** sebagai backend yang handal.

![Status](https://img.shields.io/badge/Status-Completed-success)
![Tech](https://img.shields.io/badge/Stack-NestJS_React_PostgreSQL_Docker-blue)

## 🌟 Fitur Utama
* **Kiosk Pendaftaran Mandiri**: Pasien bisa mengambil nomor antrian sendiri.
* **TV Display Realtime**: Layar antrian yang update otomatis saat dokter memanggil.
* **Dashboard Dokter**: Dokter bisa memanggil, memanggil ulang, dan menyelesaikan pasien.
* **Dashboard Admin/Manager**: Manajemen poli, user, dan melihat audit logs.
* **Role-Based Access Control (RBAC)**: Integrasi Keycloak membedakan akses Admin, Dokter, dan Manager.
* **Audit Logging**: Mencatat setiap aktivitas user (Login, Register, Antrian).

## 🛠️ Tech Stack
* **Backend**: NestJS (TypeScript), TypeORM.
* **Frontend**: React + Vite (TypeScript), Tailwind CSS.
* **Database**: PostgreSQL.
* **Auth**: Keycloak (OIDC).
* **Realtime**: Socket.io (WebSocket).
* **Infrastructure**: Docker & Docker Compose.

## 🚀 Cara Menjalankan (Quick Start)

1.  **Clone Repository**
    ```bash
    git clone [https://github.com/username-anda/klinik-queue-system.git](https://github.com/username-anda/klinik-queue-system.git)
    cd klinik-queue-system
    ```

2.  **Konfigurasi Environment**
    Copy file `.env.example` menjadi `.env` dan sesuaikan secret Keycloak Anda.

3.  **Jalankan dengan Docker**
    ```bash
    docker compose up -d --build
    ```

4.  **Akses Aplikasi**
    * Frontend: `http://localhost:5174`
    * Backend API: `http://localhost:3000`
    * Keycloak: `http://localhost:8080`

Lihat [PANDUAN.md](./PANDUAN.md) untuk konfigurasi detail Keycloak.