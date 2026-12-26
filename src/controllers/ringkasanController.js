const { Iuran, Pembayaran, Pengeluaran } = require("../models");

async function ringkasan(req, res) {
  const lunas = await Pembayaran.findAll({
    where: { status: "lunas" },
    include: [Iuran],
  });
  const totalPemasukan = lunas.reduce((total, p) => total + p.Iuran.nominal, 0);
  const totalPengeluaran = (await Pengeluaran.sum("jumlah")) || 0;
  res.json({
    totalPemasukan,
    totalPengeluaran,
    saldo: totalPemasukan - totalPengeluaran,
  });
}

module.exports = { ringkasan };
