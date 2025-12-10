# Sistem Antrian Klinik (Clinic Queue System)

Sistem manajemen antrian klinik modern yang terintegrasi dengan pemantauan *real-time* (Monitoring) dan manajemen identitas (Identity Management). Proyek ini dibangun menggunakan arsitektur *Microservices* yang dijalankan di atas Docker.

## 🚀 Tech Stack

* **Frontend:** React + Vite (TypeScript)
* **Backend:** NestJS (TypeScript)
* **Database:** PostgreSQL
* **Authentication:** Keycloak (Identity Provider)
* **Monitoring:** Prometheus & Grafana
* **Logging:** Loki & Promtail
* **Infrastructure:** Docker & Docker Compose

## 📋 Prasyarat

Pastikan di komputer Anda sudah terinstall:
* [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Wajib)
* Git

## 🛠️ Cara Menjalankan (Installation)

1.  **Clone Repository**
    ```bash
    git clone [https://github.com/AKlq12/sistem-antrian-klinik.git](https://github.com/AKlq12/sistem-antrian-klinik.git)
    cd sistem-antrian-klinik
    ```

2.  **Setup Environment Variables**
    Karena file `.env` bersifat rahasia dan tidak di-upload, Anda perlu membuatnya manual dari contoh yang ada.
    
    Buat file `.env` di folder root, lalu copy isi dari `.env.example`:
    ```bash
    cp .env.example .env
    ```
    *(Jika di Windows, cukup copy-paste manual isi `.env.example` ke file baru bernama `.env`)*.

3.  **Jalankan dengan Docker**
    Pastikan Docker Desktop sudah menyala, lalu jalankan perintah:
    ```bash
    docker-compose up -d --build
    ```
    Tunggu hingga semua container berstatus **Healthy/Up**.

## 🌐 Akses Aplikasi

Setelah berhasil dijalankan, Anda dapat mengakses layanan melalui browser:

| Layanan | URL | Keterangan |
| :--- | :--- | :--- |
| **Frontend (User)** | `http://localhost:5173` | Aplikasi Antrian Pasien |
| **Backend API** | `http://localhost:4001` | REST API NestJS |
| **Grafana** | `http://localhost:3001` | Dashboard Monitoring |
| **Prometheus** | `http://localhost:9090` | Metrics Scraper |
| **Keycloak** | `http://localhost:8080` | Login Admin & Identity Mgmt |

## 🔐 Default Credentials

Berikut adalah akun default untuk masuk ke sistem monitoring dan admin (sesuai `.env` standar):

**Grafana:**
* **User:** `admin`
* **Pass:** `admin` (Akan diminta ganti saat login pertama)

**Keycloak Admin Console:**
* **User:** `admin`
* **Pass:** `admin` (Atau sesuaikan dengan isi .env Anda)

## 📊 Fitur Monitoring

Sistem ini memantau performa aplikasi secara *real-time*:
1.  **Total Pasien Hari Ini:** Metric custom dari NestJS.
2.  **Server Health:** CPU Usage, Memory Usage (Node.js metrics).
3.  **Grafana Dashboard:** Visualisasi data antrian.

## 📝 Catatan Penting

* Jika terjadi error *Connection Refused* pada monitoring, pastikan port mapping di `docker-compose.yml` sesuai dengan konfigurasi host Anda.
* Untuk mematikan aplikasi: `docker-compose down`.