const { Op } = require("sequelize");
const { KategoriPengeluaran, Pengeluaran } = require("../models");

const cari = (id) =>
  /^\d{1,9}$/.test(id) ? KategoriPengeluaran.findByPk(id) : null;
const tidakAda = (res) =>
  res.status(404).json({ pesan: "Kategori tidak ditemukan" });

function ambilNama(body) {
  const nama = typeof body?.nama === "string" ? body.nama.trim() : "";
  return nama && nama.length <= 100 ? nama : null;
}
const namaSalah = (res) =>
  res.status(400).json({ pesan: "Nama wajib diisi, maksimal 100 karakter" });

async function daftar(req, res) {
  const { search } = req.query;
  const where = search ? { nama: { [Op.iLike]: `%${search}%` } } : {};
  res.json(
    await KategoriPengeluaran.findAll({ where, order: [["nama", "ASC"]] }),
  );
}

async function detail(req, res) {
  const kategori = await cari(req.params.id);
  if (!kategori) return tidakAda(res);
  res.json(kategori);
}

async function tambah(req, res) {
  const nama = ambilNama(req.body);
  if (!nama) return namaSalah(res);
  res.status(201).json(await KategoriPengeluaran.create({ nama }));
}

async function ubah(req, res) {
  const kategori = await cari(req.params.id);
  if (!kategori) return tidakAda(res);
  const nama = ambilNama(req.body);
  if (!nama) return namaSalah(res);
  res.json(await kategori.update({ nama }));
}

async function hapus(req, res) {
  const kategori = await cari(req.params.id);
  if (!kategori) return tidakAda(res);
  const dipakai = await Pengeluaran.count({
    where: { id_kategori: kategori.id_kategori },
  });
  if (dipakai)
    return res
      .status(409)
      .json({ pesan: "Kategori masih dipakai pengeluaran" });
  await kategori.destroy();
  res.json({ pesan: "Kategori berhasil dihapus" });
}

module.exports = { daftar, detail, tambah, ubah, hapus };
