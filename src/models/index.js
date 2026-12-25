const sequelize = require("../config/database");
const User = require("./user");
const RefreshToken = require("./RefreshToken");
const Iuran = require("./Iuran");
const Pembayaran = require("./Pembayaran");
const KategoriPengeluaran = require("./KategoriPengeluaran");
const Pengeluaran = require("./Pengeluaran");

function relasi(induk, anak, kolom, onDelete) {
  const foreignKey = { name: kolom, allowNull: false };
  induk.hasMany(anak, { foreignKey, onDelete });
  anak.belongsTo(induk, { foreignKey, onDelete });
}

relasi(User, RefreshToken, "id_users", "CASCADE");
relasi(User, Pembayaran, "id_users", "CASCADE");
relasi(Iuran, Pembayaran, "id_iuran", "CASCADE");
relasi(User, Iuran, "created_by", "RESTRICT");
relasi(User, Pengeluaran, "created_by", "RESTRICT");
relasi(KategoriPengeluaran, Pengeluaran, "id_kategori", "RESTRICT");

module.exports = {
  sequelize,
  User,
  RefreshToken,
  Iuran,
  Pembayaran,
  KategoriPengeluaran,
  Pengeluaran,
};
