const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

module.exports = sequelize.define(
  "User",
  {
    id_users: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    nama: { type: DataTypes.STRING(100), allowNull: false },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    password: { type: DataTypes.STRING, allowNull: false },
    peran: {
      type: DataTypes.ENUM("Bendahara", "Anggota"),
      allowNull: false,
      defaultValue: "Anggota",
    },
  },
  {
    tableName: "users",
    timestamps: false,
    defaultScope: { attributes: { exclude: ["password"] } },
    scopes: { denganPassword: {} },
  },
);
