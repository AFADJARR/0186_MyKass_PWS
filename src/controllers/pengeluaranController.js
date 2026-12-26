const { Op } = require("sequelize");
const { Pengeluaran, KategoriPengeluaran } = require("../models");

const relasi = [
  { model: KategoriPengeluaran, attributes: ["id_kategori", "nama"] },
];
const idValid = (id) => /^\d{1,9}$/.test(String(id));
const cari = (id) =>
  idValid(id) ? Pengeluaran.findByPk(id, { include: relasi }) : null;
const gagal = (res, kode, pesan) => res.status(kode).json({ pesan });
const pesanSalah =
  "Isi id_kategori, judul, jumlah (angka bulat lebih dari 0), dan tanggal (YYYY-MM-DD)";

function ambilData(body) {
  const { id_kategori, judul, jumlah, tanggal, catatan } = body || {};
  const t = new Date(`${tanggal}T00:00:00Z`);
  const valid =
    idValid(id_kategori) &&
    typeof judul === "string" &&
    judul.trim() &&
    judul.trim().length <= 150 &&
    Number.isInteger(jumlah) &&
    jumlah > 0 &&
    jumlah <= 2000000000 &&
    /^\d{4}-\d{2}-\d{2}$/.test(tanggal) &&
    !Number.isNaN(t.getTime()) &&
    t.toISOString().startsWith(tanggal) &&
    (catatan == null || typeof catatan === "string");
  return valid
    ? {
        id_kategori,
        judul: judul.trim(),
        jumlah,
        tanggal,
        catatan: catatan ?? null,
      }
    : null;
}

async function daftar(req, res) {
  const { search } = req.query;
  const where = search ? { judul: { [Op.iLike]: `%${search}%` } } : {};
  res.json(
    await Pengeluaran.findAll({
      where,
      include: relasi,
      order: [["tanggal", "DESC"]],
    }),
  );
}

async function detail(req, res) {
  const data = await cari(req.params.id);
  if (!data) return gagal(res, 404, "Pengeluaran tidak ditemukan");
  res.json(data);
}

async function tambah(req, res) {
  const isi = ambilData(req.body);
  if (!isi) return gagal(res, 400, pesanSalah);
  if (!(await KategoriPengeluaran.findByPk(isi.id_kategori)))
    return gagal(res, 404, "Kategori tidak ditemukan");
  res
    .status(201)
    .json(await Pengeluaran.create({ ...isi, created_by: req.user.id_users }));
}

async function ubah(req, res) {
  const data = await cari(req.params.id);
  if (!data) return gagal(res, 404, "Pengeluaran tidak ditemukan");
  const isi = ambilData(req.body);
  if (!isi) return gagal(res, 400, pesanSalah);
  if (!(await KategoriPengeluaran.findByPk(isi.id_kategori)))
    return gagal(res, 404, "Kategori tidak ditemukan");
  await data.update(isi);
  res.json(await data.reload());
}

async function hapus(req, res) {
  const data = await cari(req.params.id);
  if (!data) return gagal(res, 404, "Pengeluaran tidak ditemukan");
  await data.destroy();
  res.json({ pesan: "Pengeluaran berhasil dihapus" });
}

module.exports = { daftar, detail, tambah, ubah, hapus };
