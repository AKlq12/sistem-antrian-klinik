### 4. File `DOKUMENTASI.md`

```markdown
# 📚 Dokumentasi Teknis

## Struktur Database (Entity)

### 1. User (`users`)
Menyimpan data user lokal yang terhubung dengan Keycloak ID.
* `id`: PK, Integer.
* `keycloakId`: UUID (Relasi ke User ID di Keycloak).
* `username`, `email`, `fullName`, `role`.

### 2. Service (`services`)
Daftar Poli atau Layanan Medis.
* `id`: PK.
* `name`: Nama Poli (Contoh: Poli Gigi).
* `description`: Keterangan.
* `isActive`: Boolean.

### 3. Queue (`queues`)
Data antrian harian.
* `queueNumber`: Nomor Antrian (Format: A-001).
* `status`: Enum (`Waiting`, `Calling`, `Completed`, `Skipped`).
* `timeRegistered`, `timeCalled`, `timeCompleted`.
* `serviceId`: Relasi ke Poli.

### 4. System Logs (`system_logs`)
Audit trail aktivitas sistem untuk keamanan.
* `action`: REGISTER | LOGIN | LOGOUT | ACCOUNT_CREATED.
* `username`: Pelaku aksi.
* `details`: Keterangan tambahan (misal: Role yang diassign).
* `timestamp`: Waktu kejadian.

## API Endpoints Utama

### Auth & Users
* `POST /users/register`: Endpoint Public untuk mendaftar user baru. Backend akan meneruskan request ke Keycloak menggunakan Client Credentials.
* `GET /users`: List semua user lokal.

### Queues
* `POST /queues`: Membuat antrian baru (Kiosk).
* `GET /queues`: List semua antrian hari ini (urut berdasarkan waktu).
* `PATCH /queues/:id`: Update status antrian. **Memicu WebSocket Event**.

### Logs
* `GET /logs`: Melihat history log (Hanya bisa diakses Admin).
* `POST /logs`: Mencatat log dari frontend (misal saat Logout).

## WebSocket Events (Socket.io)

Backend memancarkan event ke Frontend untuk update realtime tanpa refresh halaman.

* **Event Name**: `queueUpdate`
* **Payload**: Object Queue lengkap (id, queueNumber, status, serviceName, dll).
* **Listener**:
    * **TV Display**: Menampilkan antrian baru & membunyikan suara saat status `Calling`.
    * **Doctor Dashboard**: Mengupdate status pasien saat ini.
    * **Admin Dashboard**: Menampilkan live log aktivitas antrian.