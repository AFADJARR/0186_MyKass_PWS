const { Op } = require("sequelize");
const bcrypt = require("bcryptjs");
const { User, RefreshToken, Pembayaran } = require("../models");
const buatAnggota = require("../utils/buatAnggota");

const gagal = (res, kode, pesan) => res.status(kode).json({ pesan });
const terisi = (v) => typeof v === "string" && v.trim() !== "";
const cari = (id) =>
  /^\d{1,9}$/.test(id)
    ? User.findOne({ where: { id_users: id, peran: "Anggota" } })
    : null;

async function daftar(req, res) {
  const { search } = req.query;
  const where = { peran: "Anggota" };
  if (search) {
    where[Op.or] = [
      { nama: { [Op.iLike]: `%${search}%` } },
      { email: { [Op.iLike]: `%${search}%` } },
    ];
  }
  res.json(await User.findAll({ where, order: [["nama", "ASC"]] }));
}

async function detail(req, res) {
  const user = await cari(req.params.id);
  if (!user) return gagal(res, 404, "Anggota tidak ditemukan");
  res.json(user);
}

async function tambah(req, res) {
  const { nama, email, password } = req.body || {};
  if (![nama, email, password].every(terisi) || password.length < 6) {
    return gagal(
      res,
      400,
      "Isi nama, email, dan password (minimal 6 karakter)",
    );
  }
  res.status(201).json(await buatAnggota({ nama, email, password }));
}

async function ubah(req, res) {
  const user = await cari(req.params.id);
  if (!user) return gagal(res, 404, "Anggota tidak ditemukan");
  const { nama, email, password } = req.body || {};
  if (![nama, email].every(terisi))
    return gagal(res, 400, "Nama dan email wajib diisi");

  const isi = { nama: nama.trim(), email: email.trim().toLowerCase() };
  if (password !== undefined) {
    if (!terisi(password) || password.length < 6)
      return gagal(res, 400, "Password minimal 6 karakter");
    isi.password = await bcrypt.hash(password, 10);
  }
  await user.update(isi);
  if (isi.password) {
    await RefreshToken.update(
      { revoked: true },
      { where: { id_users: user.id_users } },
    );
  }
  res.json({
    id_users: user.id_users,
    nama: user.nama,
    email: user.email,
    peran: user.peran,
  });
}

async function hapus(req, res) {
  const user = await cari(req.params.id);
  if (!user) return gagal(res, 404, "Anggota tidak ditemukan");
  const lunas = await Pembayaran.count({
    where: { id_users: user.id_users, status: "lunas" },
  });
  if (lunas) return gagal(res, 409, "Anggota sudah punya pembayaran lunas");
  await user.destroy();
  res.json({ pesan: "Anggota berhasil dihapus" });
}

module.exports = { daftar, detail, tambah, ubah, hapus };
