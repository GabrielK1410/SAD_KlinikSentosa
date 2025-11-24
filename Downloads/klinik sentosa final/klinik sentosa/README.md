# 🏥 Klinik Sentosa - Sistem Informasi Manajemen Klinik

Aplikasi web modern untuk manajemen operasional klinik kesehatan, terintegrasi penuh dengan **Supabase** sebagai backend cloud database. Aplikasi ini mencakup alur kerja lengkap mulai dari pendaftaran pasien, pemeriksaan dokter, hingga pembayaran dan pengambilan obat di apotek.

![Klinik Sentosa Dashboard](https://via.placeholder.com/800x400?text=Klinik+Sentosa+Dashboard)

## 🚀 Fitur Utama

Aplikasi ini memiliki 3 role pengguna dengan fitur spesifik:

### 1. 👨‍💼 Administrator (Admin)

- **Dashboard Statistik:** Monitor jumlah pasien, antrian aktif, dan pendapatan harian secara real-time.
- **Manajemen Pasien:** Pendaftaran pasien baru dan pencarian data pasien.
- **Manajemen Antrian:** Mengatur antrian untuk Dokter Umum dan Spesialis.
- **Laporan:** Melihat laporan transaksi dan pendapatan harian.

### 2. 👨‍⚕️ Dokter

- **Antrian Pasien:** Melihat daftar pasien yang menunggu diperiksa.
- **Rekam Medis:** Mencatat diagnosis, keluhan, dan tanda vital pasien.
- **Resep Digital:** Membuat resep obat yang langsung terhubung ke stok apotek.
- **Riwayat Pasien:** Melihat riwayat kunjungan dan pengobatan pasien sebelumnya.

### 3. 💊 Apoteker

- **Validasi Resep:** Menerima resep digital dari dokter.
- **Manajemen Stok:** Monitor stok obat real-time dengan peringatan stok menipis.
- **Kasir & Pembayaran:** Memproses pembayaran (Tunai, QRIS, Transfer) dan cetak struk.
- **Penyerahan Obat:** Mengubah status resep menjadi selesai/diambil.

## 🛠️ Teknologi yang Digunakan

- **Frontend:** HTML5, CSS3 (Modern UI/UX), Vanilla JavaScript (ES6+).
- **Backend:** [Supabase](https://supabase.com/) (PostgreSQL Database, Auth, Realtime).
- **Library:**
  - `supabase-js`: Untuk koneksi ke database.
  - `jspdf` (Opsional): Untuk fitur cetak laporan/struk.

## 📦 Cara Instalasi & Menjalankan

1.  **Clone Repository**

    ```bash
    git clone https://github.com/GabrielK1410/SAD-KlinikSentosa.git
    cd klinik-sentosa
    ```

| :------------------- | :------------- | :------------- |
| **Admin** | `admin` | `admin123` |
| **Dokter Umum** | `dr_umum` | `umum123` |
| **Dokter Spesialis** | `dr_spesialis` | `spesialis123` |
| **Apoteker** | `apoteker` | `apoteker123` |

## 📂 Struktur Folder

```
klinik-sentosa/
├── index.html          # Halaman utama (Single Page Application)
├── styles.css          # Styling & Desain Responsif
├── script.js           # Logika Aplikasi & DOM Manipulation
├── supabase-config.js  # Konfigurasi & Class Database Supabase
└── README.md           # Dokumentasi Proyek
```

## 📝 Catatan Pengembang

- Aplikasi ini menggunakan arsitektur **SPA (Single Page Application)** sederhana tanpa framework berat.
- Semua data disimpan secara persisten di Cloud (Supabase), sehingga data tidak hilang saat browser di-refresh.
- Sistem antrian dan stok obat bekerja secara real-time.

---

**Dibuat oleh [Gabriel Nehemia Kaunang & Venalveol Samuel Manampiring ]**
