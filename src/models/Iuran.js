const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

module.exports = sequelize.define(
  "Iuran",
  {
    id_iuran: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nama: { type: DataTypes.STRING(100), allowNull: false },
    nominal: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1 },
    },
    jatuh_tempo: { type: DataTypes.DATEONLY, allowNull: false },
  },
  { tableName: "iuran", timestamps: false },
);
