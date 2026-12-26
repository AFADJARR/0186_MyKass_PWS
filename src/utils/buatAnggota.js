const bcrypt = require("bcryptjs");
const { sequelize, User, Iuran, Pembayaran } = require("../models");

async function buatAnggota({ nama, email, password }) {
  const hash = await bcrypt.hash(password, 10);
  return sequelize.transaction(async (transaction) => {
    const user = await User.create(
      {
        nama: nama.trim(),
        email: email.trim().toLowerCase(),
        password: hash,
        peran: "Anggota",
      },
      { transaction },
    );
    const daftarIuran = await Iuran.findAll({ transaction });
    await Pembayaran.bulkCreate(
      daftarIuran.map((i) => ({
        id_users: user.id_users,
        id_iuran: i.id_iuran,
      })),
      { transaction },
    );
    return {
      id_users: user.id_users,
      nama: user.nama,
      email: user.email,
      peran: user.peran,
    };
  });
}

module.exports = buatAnggota;
