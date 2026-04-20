# SPK Weighted Product Method (WPM) - AIESEC

Sistem Pendukung Keputusan (SPK) menggunakan metode *Weighted Product* (WP). Dibangun dengan arsitektur MVC menggunakan Node.js (Express.js) dan MySQL.

## 🛠️ Persyaratan Sistem (Prerequisites)
Sebelum menjalankan atau men-deploy aplikasi ini, pastikan server/komputer Anda sudah terpasang:
1. **Node.js** (Versi 16 atau lebih baru)
2. **NPM** (Bawaan dari Node.js)
3. **MySQL Server** (XAMPP, Laragon, MySQL Workbench, atau sistem database cloud)

---

## 🚀 Panduan Instalasi & Deployment

### 1. Clone Repositori
Clone (unduh) project ini ke perangkat Anda.
```bash
git clone https://github.com/Zakkyaulia/spk_aiesec.git
cd spk_aiesec
```

### 2. Install Dependensi
Unduh seluruh library yang dibutuhkan sistem.
```bash
npm install
```

### 3. Konfigurasi Environment (`.env`)
Salin file pengaturan bawaan dan sesuaikan dengan konfigurasi server/database Anda.
1. Copy file `.env.example` lalu ubah namanya menjadi `.env`.
2. Buka file `.env` yang baru dibuat dan isi / sesuaikan detail berikut:
```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=            # Isi pass DB Anda (kosongkan jika pakai XAMPP default)
DB_NAME=spk_weighted_product

PORT=3000
SESSION_SECRET=ganti_dengan_bebas_karakter_sandi_acak
```

### 4. Setup Database & Migrasi
Buat database kosong terlebih dahulu di MySQL Anda bernama `spk_weighted_product` (Sesuai dengan yang Anda isi di `DB_NAME`).

Setelah database dibuat, jalankan perintah migrasi ini untuk menyusun seluruh tabel secara otomatis:
```bash
npm run migrate
```

*(Opsional)* Jika Anda butuh akun percobaan/dummy untuk langsung dipakai login, jalankan fitur *Seeder*:
```bash
npm run seed
```
Akun dummy yang dibuat:
- **Email:** `demo@spk.com`
- **Password:** `demo1234`

### 5. Jalankan Aplikasi
Untuk mode pengembangan *(development)*:
```bash
npm run dev
```

Untuk mode Server Asli *(production/deployment)*:
```bash
npm start
```

Aplikasi sekarang sudah dapat diakses di browser melalui: `http://localhost:3000` (atau IP server Anda).

---

## 📦 Tips Deployment Tambahan (VPS/Server Online)
Jika Anda meletakkan web ini di sistem operasi VPS (seperti Ubuntu, dll):
- Gunakan process manager seperti **PM2** agar aplikasi tetap berjalan meski terminal ditutup:
  ```bash
  npm install -g pm2
  pm2 start app.js --name "spk_wpm"
  ```
- Kombinasikan dengan **Nginx** sebagai *Reverse Proxy* untuk menghubungkan port `3000` Node.js ke port standar web `80` (HTTP) atau `443` (HTTPS).
