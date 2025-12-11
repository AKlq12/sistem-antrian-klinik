# 📝 Ringkasan Proyek

## Latar Belakang
Proyek ini dibuat untuk memodernisasi sistem antrian manual menjadi digital. Tujuannya adalah mengurangi kerumunan di ruang tunggu dan memberikan transparansi urutan antrian kepada pasien maupun dokter.

## Arsitektur Solusi
Sistem ini menggunakan arsitektur **Monorepo** (Frontend dan Backend dalam satu repositori) yang dijalankan menggunakan Containerization (Docker).

1.  **Frontend (React)**: Bertindak sebagai antarmuka untuk Pasien (Kiosk/TV) dan Staff (Dashboard). Berkomunikasi dengan Backend via REST API dan menerima update via WebSocket.
2.  **Backend (NestJS)**: Mengelola logika bisnis, database, dan komunikasi dengan Keycloak.
3.  **Identity Provider (Keycloak)**: Menangani seluruh manajemen user, login, register, dan pembagian hak akses (Role).

## Alur Data
1.  Pasien mendaftar di **Kiosk** -> Data masuk DB -> Socket memicu update ke **TV Display**.
2.  **Dokter** login -> Melihat antrian -> Klik "Panggil".
3.  **TV Display** berbunyi dan menampilkan nomor antrian yang dipanggil.
4.  Data tersimpan di database PostgreSQL dan aktivitas tercatat di tabel Logs.