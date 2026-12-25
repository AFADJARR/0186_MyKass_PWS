const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

module.exports = sequelize.define(
  "Pengeluaran",
  {
    id_pengeluaran: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    judul: { type: DataTypes.STRING(150), allowNull: false },
    jumlah: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
    tanggal: { type: DataTypes.DATEONLY, allowNull: false },
    catatan: { type: DataTypes.TEXT },
  },
  { tableName: "pengeluaran", timestamps: false },
);
