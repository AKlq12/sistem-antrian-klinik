# 📖 Panduan Instalasi & Konfigurasi Sistem

Dokumen ini berisi langkah-langkah lengkap untuk menginstal, mengonfigurasi, dan menjalankan sistem menggunakan Docker.

## 1. Prasyarat
Pastikan komputer Anda sudah terinstall:
* Docker & Docker Compose.
* Git.

## 2. Konfigurasi Keycloak (LANGKAH KRUSIAL)

Sistem ini menggunakan **Keycloak** untuk manajemen user. Anda harus melakukan konfigurasi manual saat pertama kali container dijalankan.

### A. Login Admin
1.  Jalankan Docker: `docker compose up -d`
2.  Buka: `http://localhost:8080/admin/`
3.  Login: `keycloak_admin` / `keycloak_admin_pass`

### B. Buat Realm
1.  Klik dropdown "Master" -> **Create Realm**.
2.  Nama Realm: **`KlinikAntrian`**.

### C. Setup Client 1: Frontend (Aplikasi React)
Client ini untuk login user via browser dan tempat menyimpan Role.

1.  **Create client**: `klinik-queue-app`.
2.  **Capability config**:
    * Client authentication: **OFF** (Public).
    * Standard flow: **ON**.
    * Direct access grants: **ON**.
3.  **Access settings**:
    * Valid redirect URIs: `http://localhost:5174/*`
    * Web origins: `+`
4.  **BUAT ROLE (PENTING)**:
    * Masuk tab **Roles** di dalam client ini.
    * Buat role: `dokter`, `admin`, `manager`.

### D. Setup Client 2: Backend Service (NestJS)
Client ini untuk backend membuat user baru (Service Account).

1.  **Create client**: `klinik-backend-service`.
2.  **Capability config**:
    * Client authentication: **ON** (Confidential).
    * **Service accounts roles**: **ON** (Wajib!).
    * Standard flow: **OFF**.
3.  **Service Account Roles**:
    * Masuk tab **Service Account Roles**.
    * Assign role: `view-clients`, `query-clients`, `manage-users`, `view-users` (filter by client `realm-management`).
4.  **Ambil Secret**:
    * Masuk tab **Credentials**.
    * Copy **Client Secret**.

## 3. Konfigurasi Environment (.env)

Buat file `.env` di root folder dan isi sebagai berikut:

```env
# Database
POSTGRES_HOST=db
POSTGRES_PORT=5432
POSTGRES_USER=klinik_user
POSTGRES_PASSWORD=klinik_secret_pass
POSTGRES_DB=klinik_db

# Keycloak Admin
KEYCLOAK_ADMIN=keycloak_admin
KEYCLOAK_ADMIN_PASSWORD=keycloak_admin_pass

# Keycloak Config
KEYCLOAK_URL=http://keycloak:8080
KEYCLOAK_REALM=KlinikAntrian

# Backend Client (Confidential)
KEYCLOAK_CLIENT_ID=klinik-backend-service
KEYCLOAK_CLIENT_SECRET=PASTE_SECRET_DARI_LANGKAH_2D_DISINI

# Frontend Client (Target Role)
KEYCLOAK_TARGET_CLIENT_ID=klinik-queue-app

# Public Key (Realm Settings -> Keys -> RS256 -> Public Key)
KEYCLOAK_PUBLIC_KEY=MIIBIjANBgkq... (Pastikan 1 baris panjang)

# App Port
PORT=3000


## 4. Cara Menjalankan
# Build dan Jalankan
docker compose up -d --build

# Cek Logs jika ada error
docker compose logs -f backend

## 5. Penggunaan
Registrasi: http://localhost:5174/register

Login Dokter/Admin: http://localhost:5174 (Klik tombol dashboard yang sesuai).

Kiosk Pasien: http://localhost:5174/kiosk