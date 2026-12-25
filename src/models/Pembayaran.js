const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

module.exports = sequelize.define(
  "Pembayaran",
  {
    id_pembayaran: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    id_users: { type: DataTypes.INTEGER, allowNull: false },
    id_iuran: { type: DataTypes.INTEGER, allowNull: false },
    status: {
      type: DataTypes.ENUM("belum", "menunggu", "lunas"),
      allowNull: false,
      defaultValue: "belum",
    },
    tanggal_bayar: { type: DataTypes.DATE },
    bukti: { type: DataTypes.STRING },
  },
  {
    tableName: "pembayaran",
    timestamps: false,
    indexes: [{ unique: true, fields: ["id_users", "id_iuran"] }],
  },
);
