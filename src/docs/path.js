const { op, crud, idParam, cariParam } = require("./helper");

const akun = { nama: "Budi", email: "budi@mykass.com", password: "rahasia123" };
const token = { refreshToken: "tempel_refresh_token" };
const statusParam = {
  name: "status",
  in: "query",
  schema: { type: "string", enum: ["belum", "menunggu", "lunas"] },
};

module.exports = {
  "/api/auth/register": {
    post: op("Auth", "Daftar sebagai Anggota", {
      body: akun,
      publik: true,
      status: 201,
    }),
  },
  "/api/auth/login": {
    post: op("Auth", "Login", {
      body: { email: akun.email, password: akun.password },
      publik: true,
    }),
  },
  "/api/auth/refresh": {
    post: op("Auth", "Perbarui token", { body: token, publik: true }),
  },
  "/api/auth/logout": {
    post: op("Auth", "Logout", { body: token, publik: true }),
  },

  ...crud("Anggota", "/api/anggota", akun),
  ...crud("Kategori", "/api/kategori", { nama: "Perlengkapan" }),
  ...crud("Iuran", "/api/iuran", {
    nama: "Kas Januari",
    nominal: 10000,
    jatuh_tempo: "2027-01-10",
  }),
  ...crud("Pengeluaran", "/api/pengeluaran", {
    id_kategori: 1,
    judul: "Beli spidol",
    jumlah: 5000,
    tanggal: "2026-12-27",
    catatan: "Untuk kelas",
  }),

  "/api/pembayaran": {
    get: op("Pembayaran", "Daftar dan cari tagihan", {
      params: [cariParam, statusParam],
    }),
    post: op("Pembayaran", "Tambah tagihan", {
      body: { id_users: 2, id_iuran: 1 },
      status: 201,
    }),
  },
  "/api/pembayaran/{id}": {
    get: op("Pembayaran", "Detail tagihan", { params: [idParam] }),
    delete: op("Pembayaran", "Hapus tagihan", { params: [idParam] }),
  },
  "/api/pembayaran/{id}/bukti": {
    put: op("Pembayaran", "Kirim link bukti", {
      params: [idParam],
      body: { bukti: "https://contoh.com/bukti.jpg" },
    }),
  },
  "/api/pembayaran/{id}/verifikasi": {
    put: op("Pembayaran", "Terima atau tolak bukti", {
      params: [idParam],
      body: { aksi: "terima" },
    }),
  },
  "/api/pembayaran/{id}/tunai": {
    put: op("Pembayaran", "Catat bayar tunai", { params: [idParam] }),
  },

  "/api/ringkasan": {
    get: op("Ringkasan", "Pemasukan, pengeluaran, dan saldo"),
  },
};
