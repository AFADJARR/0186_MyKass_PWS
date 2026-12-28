const { op, crud, idParam, cariParam } = require("./helper");

const akun = { nama: "Budi", email: "budi@mykass.com", password: "rahasia123" };
const user = {
  id_users: 2,
  nama: "Budi",
  email: "budi@mykass.com",
  peran: "Anggota",
};
const token = { accessToken: "jwt_access", refreshToken: "jwt_refresh" };
const kirimToken = { refreshToken: "tempel_refresh_token" };

const kategori = { id_kategori: 1, nama: "Perlengkapan" };
const iuran = {
  id_iuran: 1,
  nama: "Kas Januari",
  nominal: 10000,
  jatuh_tempo: "2027-01-10",
  created_by: 1,
};
const isiPengeluaran = {
  id_kategori: 1,
  judul: "Beli spidol",
  jumlah: 5000,
  tanggal: "2026-12-28",
  catatan: "Untuk kelas",
};
const pengeluaran = { id_pengeluaran: 1, ...isiPengeluaran, created_by: 1 };
const tagihanBaru = {
  id_pembayaran: 1,
  id_users: 2,
  id_iuran: 1,
  status: "belum",
};
const tagihan = {
  ...tagihanBaru,
  tanggal_bayar: null,
  bukti: null,
  User: { id_users: 2, nama: "Budi" },
  Iuran: {
    id_iuran: 1,
    nama: "Kas Januari",
    nominal: 10000,
    jatuh_tempo: "2027-01-10",
  },
};
const isiTagihan = { id_users: 2, id_iuran: 1 };
const statusParam = {
  name: "status",
  in: "query",
  schema: { type: "string", enum: ["belum", "menunggu", "lunas"] },
};

const aksi = (summary, body) => ({
  put: op("Pembayaran", summary, { params: [idParam], body, hasil: tagihan }),
});

module.exports = {
  "/api/ping": {
    get: op("Umum", "Cek server", { publik: true, hasil: { pesan: "pong" } }),
  },

  "/api/auth/register": {
    post: op("Auth", "Daftar sebagai Anggota", {
      body: akun,
      hasil: user,
      publik: true,
      status: 201,
    }),
  },
  "/api/auth/login": {
    post: op("Auth", "Login", {
      body: { email: akun.email, password: akun.password },
      hasil: {
        ...token,
        user: { id_users: 2, nama: "Budi", peran: "Anggota" },
      },
      publik: true,
    }),
  },
  "/api/auth/refresh": {
    post: op("Auth", "Perbarui token", {
      body: kirimToken,
      hasil: token,
      publik: true,
    }),
  },
  "/api/auth/logout": {
    post: op("Auth", "Logout", {
      body: kirimToken,
      hasil: { pesan: "Logout berhasil" },
      publik: true,
    }),
  },

  ...crud("Anggota", "/api/anggota", {
    body: akun,
    item: user,
    opsionalUbah: ["password"],
  }),
  ...crud("Kategori", "/api/kategori", {
    body: { nama: "Perlengkapan" },
    item: kategori,
  }),
  ...crud("Iuran", "/api/iuran", {
    body: { nama: "Kas Januari", nominal: 10000, jatuh_tempo: "2027-01-10" },
    item: iuran,
  }),
  ...crud("Pengeluaran", "/api/pengeluaran", {
    body: isiPengeluaran,
    item: { ...pengeluaran, KategoriPengeluaran: kategori },
    itemBaru: pengeluaran,
    opsional: ["catatan"],
  }),

  "/api/pembayaran": {
    get: op("Pembayaran", "Daftar dan cari tagihan", {
      params: [cariParam, statusParam],
      hasil: [tagihan],
    }),
    post: op("Pembayaran", "Tambah tagihan", {
      body: isiTagihan,
      hasil: tagihanBaru,
      status: 201,
    }),
  },
  "/api/pembayaran/{id}": {
    get: op("Pembayaran", "Detail tagihan", {
      params: [idParam],
      hasil: tagihan,
    }),
    ...aksi("Ubah tagihan berstatus belum", isiTagihan),
    delete: op("Pembayaran", "Hapus tagihan", {
      params: [idParam],
      hasil: { pesan: "Tagihan berhasil dihapus" },
    }),
  },
  "/api/pembayaran/{id}/bukti": aksi("Kirim link bukti", {
    bukti: "https://contoh.com/bukti.jpg",
  }),
  "/api/pembayaran/{id}/verifikasi": aksi("Terima atau tolak bukti", {
    aksi: "terima",
  }),
  "/api/pembayaran/{id}/tunai": aksi("Catat bayar tunai"),

  "/api/ringkasan": {
    get: op("Ringkasan", "Pemasukan, pengeluaran, dan saldo", {
      hasil: { totalPemasukan: 10000, totalPengeluaran: 5000, saldo: 5000 },
    }),
  },
};
