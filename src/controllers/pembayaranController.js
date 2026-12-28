const { Op } = require("sequelize");
const { User, Iuran, Pembayaran } = require("../models");

const relasi = [
  { model: User, attributes: ["id_users", "nama"] },
  { model: Iuran, attributes: ["id_iuran", "nama", "nominal", "jatuh_tempo"] },
];
const idValid = (id) => /^\d{1,9}$/.test(String(id));
const gagal = (res, kode, pesan) => res.status(kode).json({ pesan });

// Anggota hanya bisa menjangkau tagihannya sendiri
async function cari(req) {
  if (!idValid(req.params.id)) return null;
  const where = { id_pembayaran: req.params.id };
  if (req.user.peran !== "Bendahara") where.id_users = req.user.id_users;
  return Pembayaran.findOne({ where, include: relasi });
}

async function daftar(req, res) {
  const { search, status } = req.query;
  const where = {};
  if (req.user.peran !== "Bendahara") where.id_users = req.user.id_users;
  if (status) {
    if (!["belum", "menunggu", "lunas"].includes(status))
      return gagal(res, 400, "Status tidak dikenal");
    where.status = status;
  }
  if (search) {
    where[Op.or] = [
      { "$User.nama$": { [Op.iLike]: `%${search}%` } },
      { "$Iuran.nama$": { [Op.iLike]: `%${search}%` } },
    ];
  }
  res.json(
    await Pembayaran.findAll({
      where,
      include: relasi,
      order: [["id_pembayaran", "DESC"]],
    }),
  );
}

async function detail(req, res) {
  const data = await cari(req);
  if (!data) return gagal(res, 404, "Tagihan tidak ditemukan");
  res.json(data);
}

async function tambah(req, res) {
  const { id_users, id_iuran } = req.body || {};
  if (!idValid(id_users) || !idValid(id_iuran))
    return gagal(res, 400, "id_users dan id_iuran wajib diisi");
  const anggota = await User.findOne({ where: { id_users, peran: "Anggota" } });
  const iuran = await Iuran.findByPk(id_iuran);
  if (!anggota || !iuran)
    return gagal(res, 404, "Anggota atau iuran tidak ditemukan");
  res.status(201).json(await Pembayaran.create({ id_users, id_iuran }));
}

// ubah status hanya kalau status sekarang sesuai
async function ubahStatus(req, res, dari, nilai) {
  const data = await cari(req);
  if (!data) return gagal(res, 404, "Tagihan tidak ditemukan");
  const [jumlah] = await Pembayaran.update(nilai, {
    where: { id_pembayaran: data.id_pembayaran, status: dari },
  });
  if (!jumlah)
    return gagal(
      res,
      409,
      `Aksi tidak bisa dilakukan pada status ${data.status}`,
    );
  res.json(await data.reload());
}

async function unggahBukti(req, res) {
  const { bukti } = req.body || {};
  if (
    typeof bukti !== "string" ||
    !/^https?:\/\/\S+$/.test(bukti) ||
    bukti.length > 255
  ) {
    return gagal(
      res,
      400,
      "bukti harus berupa link http/https, maksimal 255 karakter",
    );
  }
  return ubahStatus(req, res, "belum", { status: "menunggu", bukti });
}

async function verifikasi(req, res) {
  const { aksi } = req.body || {};
  if (aksi === "terima")
    return ubahStatus(req, res, "menunggu", {
      status: "lunas",
      tanggal_bayar: new Date(),
    });
  if (aksi === "tolak")
    return ubahStatus(req, res, "menunggu", { status: "belum", bukti: null });
  return gagal(res, 400, "aksi harus terima atau tolak");
}

async function tunai(req, res) {
  return ubahStatus(req, res, ["belum", "menunggu"], {
    status: "lunas",
    tanggal_bayar: new Date(),
  });
}

async function hapus(req, res) {
  const data = await cari(req);
  if (!data) return gagal(res, 404, "Tagihan tidak ditemukan");
  if (data.status === "lunas")
    return gagal(res, 409, "Tagihan lunas tidak bisa dihapus");
  await data.destroy();
  res.json({ pesan: "Tagihan berhasil dihapus" });
}

async function ubah(req, res) {
  const data = await cari(req);
  if (!data) return gagal(res, 404, "Tagihan tidak ditemukan");
  if (data.status !== "belum")
    return gagal(res, 409, "Hanya tagihan berstatus belum yang bisa diubah");
  const { id_users, id_iuran } = req.body || {};
  if (!idValid(id_users) || !idValid(id_iuran))
    return gagal(res, 400, "id_users dan id_iuran wajib diisi");
  const anggota = await User.findOne({ where: { id_users, peran: "Anggota" } });
  const iuran = await Iuran.findByPk(id_iuran);
  if (!anggota || !iuran)
    return gagal(res, 404, "Anggota atau iuran tidak ditemukan");
  await data.update({ id_users, id_iuran });
  res.json(await data.reload());
}

module.exports = {
  daftar,
  detail,
  tambah,
  ubah,
  unggahBukti,
  verifikasi,
  tunai,
  hapus,
};
