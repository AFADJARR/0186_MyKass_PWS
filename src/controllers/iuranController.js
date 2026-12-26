const { Op } = require("sequelize");
const { sequelize, User, Iuran, Pembayaran } = require("../models");

const cari = (id) => (/^\d{1,9}$/.test(id) ? Iuran.findByPk(id) : null);
const tidakAda = (res) =>
  res.status(404).json({ pesan: "Iuran tidak ditemukan" });
const dataSalah = (res) =>
  res.status(400).json({
    pesan:
      "Isi nama, nominal (angka bulat lebih dari 0), dan jatuh_tempo (YYYY-MM-DD)",
  });

function ambilData(body) {
  const { nama, nominal, jatuh_tempo } = body || {};
  const namaOk =
    typeof nama === "string" && nama.trim() && nama.trim().length <= 100;
  const nominalOk =
    Number.isInteger(nominal) && nominal > 0 && nominal <= 2000000000;
  const tanggal = new Date(`${jatuh_tempo}T00:00:00Z`);
  const tanggalOk =
    /^\d{4}-\d{2}-\d{2}$/.test(jatuh_tempo) &&
    !Number.isNaN(tanggal.getTime()) &&
    tanggal.toISOString().startsWith(jatuh_tempo);
  return namaOk && nominalOk && tanggalOk
    ? { nama: nama.trim(), nominal, jatuh_tempo }
    : null;
}

async function daftar(req, res) {
  const { search } = req.query;
  const where = search ? { nama: { [Op.iLike]: `%${search}%` } } : {};
  res.json(await Iuran.findAll({ where, order: [["jatuh_tempo", "DESC"]] }));
}

async function detail(req, res) {
  const iuran = await cari(req.params.id);
  if (!iuran) return tidakAda(res);
  res.json(iuran);
}

async function tambah(req, res) {
  const data = ambilData(req.body);
  if (!data) return dataSalah(res);

  const iuran = await sequelize.transaction(async (transaction) => {
    const baru = await Iuran.create(
      { ...data, created_by: req.user.id_users },
      { transaction },
    );
    const anggota = await User.findAll({
      where: { peran: "Anggota" },
      transaction,
    });
    await Pembayaran.bulkCreate(
      anggota.map((a) => ({ id_users: a.id_users, id_iuran: baru.id_iuran })),
      { transaction },
    );
    return baru;
  });
  res.status(201).json(iuran);
}

async function ubah(req, res) {
  const iuran = await cari(req.params.id);
  if (!iuran) return tidakAda(res);
  const data = ambilData(req.body);
  if (!data) return dataSalah(res);
  if (data.nominal !== iuran.nominal) {
    const lunas = await Pembayaran.count({
      where: { id_iuran: iuran.id_iuran, status: "lunas" },
    });
    if (lunas)
      return res
        .status(409)
        .json({ pesan: "Nominal tidak bisa diubah, sudah ada yang lunas" });
  }
  res.json(await iuran.update(data));
}

async function hapus(req, res) {
  const iuran = await cari(req.params.id);
  if (!iuran) return tidakAda(res);
  const lunas = await Pembayaran.count({
    where: { id_iuran: iuran.id_iuran, status: "lunas" },
  });
  if (lunas)
    return res
      .status(409)
      .json({ pesan: "Iuran sudah punya pembayaran lunas" });
  await iuran.destroy();
  res.json({ pesan: "Iuran berhasil dihapus" });
}

module.exports = { daftar, detail, tambah, ubah, hapus };
