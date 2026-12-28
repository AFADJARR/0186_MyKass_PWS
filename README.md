# MyKass API (PWS)

Backend pencatatan kas kelas: iuran, pembayaran, pengeluaran, dan saldo. Final project mata kuliah Pengembangan Web Service.

- **Nama:** Fadjar
- **NIM:** (isi NIM lengkap)
- **Kampus:** Teknologi Informasi, Universitas Muhammadiyah Yogyakarta

## Link

- API: https://0186-my-kass-pws.vercel.app
- Dokumentasi Swagger: https://0186-my-kass-pws.vercel.app/api-docs

## Teknologi

Node.js, Express, PostgreSQL (Supabase), Sequelize, JWT dengan refresh token, bcrypt, Swagger/OpenAPI, Vercel.

## Fitur

- Register, login, refresh token, dan logout
- Hak akses berdasarkan peran **Bendahara** dan **Anggota**
- CRUDS anggota, iuran, pembayaran, kategori, dan pengeluaran
- Tagihan otomatis untuk setiap Anggota
- Kirim link bukti bayar, verifikasi, dan catat tunai
- Ringkasan pemasukan, pengeluaran, dan saldo

## Progress

- [x] Setup project dan koneksi Supabase
- [x] Model, relasi, dan seed
- [x] Autentikasi dan otorisasi
- [x] CRUDS lima fitur
- [x] Dokumentasi Swagger
- [x] Deploy Vercel

## Menjalankan di Lokal

```bash
git clone https://github.com/AFADJARR/0186_MyKass_PWS.git
cd 0186_MyKass_PWS
npm install
```

Salin `.env.example` menjadi `.env`, lalu isi `PORT`, `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `BENDAHARA_NAMA`, `BENDAHARA_EMAIL` (huruf kecil), dan `BENDAHARA_PASSWORD`.

```bash
npm run db:sync   # buat tabel
npm run db:seed   # buat akun Bendahara
npm run dev       # jalankan server
```

## Penggunaan API

1. Login lewat `POST /api/auth/login`.
2. Kirim header `Authorization: Bearer <accessToken>` (di Swagger lewat tombol **Authorize**).
3. Access token berlaku 15 menit, perbarui lewat `POST /api/auth/refresh`. Refresh token berlaku 7 hari.

| Endpoint | Method | Akses |
|---|---|---|
| `/api/ping` | GET | Publik |
| `/api/auth/register`, `/login`, `/refresh`, `/logout` | POST | Publik |
| `/api/anggota`, `/api/anggota/:id` | GET, POST, PUT, DELETE | Bendahara |
| `/api/kategori`, `/api/iuran`, `/api/pengeluaran` (termasuk `/:id`) | GET | Semua yang login |
| `/api/kategori`, `/api/iuran`, `/api/pengeluaran` (termasuk `/:id`) | POST, PUT, DELETE | Bendahara |
| `/api/pembayaran`, `/api/pembayaran/:id` | GET | Bendahara semua, Anggota miliknya |
| `/api/pembayaran`, `/api/pembayaran/:id` | POST, PUT, DELETE | Bendahara |
| `/api/pembayaran/:id/bukti` | PUT | Bendahara, atau Anggota pemilik |
| `/api/pembayaran/:id/verifikasi`, `/:id/tunai` | PUT | Bendahara |
| `/api/ringkasan` | GET | Semua yang login |

Pencarian memakai `?search=`. Format error: `{ "pesan": "..." }`

## Aturan Bisnis

- Register selalu menjadi Anggota; Bendahara dibuat lewat seed.
- Iuran baru otomatis membuat tagihan `belum` untuk semua Anggota, dan Anggota baru mendapat tagihan iuran yang sudah ada.
- Status pembayaran: `belum` → `menunggu` → `lunas`. Jika ditolak kembali ke `belum`. Pembayaran tunai langsung `lunas`.
- Hanya tagihan berstatus `belum` yang bisa diubah.
- Saldo = total nominal pembayaran lunas dikurangi total pengeluaran.
- Kategori yang dipakai tidak bisa dihapus. Anggota, iuran, dan tagihan dengan status lunas tidak bisa dihapus.
- Nominal iuran tidak bisa diubah jika sudah ada yang lunas.

## ERD

![ERD MyKass](docs/erd.png)

## Use Case

![Use Case MyKass](docs/usecase.png)
