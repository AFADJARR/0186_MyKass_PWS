const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

module.exports = sequelize.define(
  "KategoriPengeluaran",
  {
    id_kategori: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nama: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  },
  { tableName: "kategori_pengeluaran", timestamps: false },
);
