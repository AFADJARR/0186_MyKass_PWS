const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const {
  sequelize,
  User,
  RefreshToken,
  Iuran,
  Pembayaran,
} = require("../models");
const { buatAccessToken, buatRefreshToken } = require("../utils/token");
const buatAnggota = require("../utils/buatAnggota");

async function terbitkanToken(user) {
  const accessToken = buatAccessToken(user);
  const refreshToken = buatRefreshToken(user);
  const { exp } = jwt.decode(refreshToken);
  await RefreshToken.create({
    id_users: user.id_users,
    token: refreshToken,
    expires_at: new Date(exp * 1000),
  });
  return { accessToken, refreshToken };
}

async function register(req, res) {
  const { nama, email, password } = req.body || {};
  if (
    ![nama, email, password].every((v) => typeof v === "string" && v.trim())
  ) {
    return res
      .status(400)
      .json({ pesan: "Nama, email, dan password wajib diisi" });
  }
  if (password.length < 6) {
    return res.status(400).json({ pesan: "Password minimal 6 karakter" });
  }
  const hash = await bcrypt.hash(password, 10);

  const user = await sequelize.transaction(async (transaction) => {
    const baru = await User.create(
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
        id_users: baru.id_users,
        id_iuran: i.id_iuran,
      })),
      { transaction },
    );
    return baru;
  });

  res
    .status(201)
    .json({
      id_users: user.id_users,
      nama: user.nama,
      email: user.email,
      peran: user.peran,
    });
}

async function login(req, res) {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ pesan: "Email dan password wajib diisi" });
  }
  const user = await User.scope("denganPassword").findOne({
    where: { email: email.trim().toLowerCase() },
  });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ pesan: "Email atau password salah" });
  }
  const token = await terbitkanToken(user);
  res.json({
    ...token,
    user: { id_users: user.id_users, nama: user.nama, peran: user.peran },
  });
}

async function refresh(req, res) {
  const { refreshToken } = req.body || {};
  if (typeof refreshToken !== "string") {
    return res.status(400).json({ pesan: "refreshToken wajib diisi" });
  }
  let data;
  try {
    data = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    return res
      .status(401)
      .json({ pesan: "Refresh token tidak valid atau kedaluwarsa" });
  }
  // cabut token lama; kalau sudah pernah dicabut, tidak ada baris yang berubah
  const [jumlah] = await RefreshToken.update(
    { revoked: true },
    { where: { token: refreshToken, revoked: false } },
  );
  const user = jumlah ? await User.findByPk(data.id_users) : null;
  if (!user) {
    return res.status(401).json({ pesan: "Refresh token sudah tidak berlaku" });
  }
  res.json(await terbitkanToken(user));
}

async function logout(req, res) {
  const { refreshToken } = req.body || {};
  if (typeof refreshToken !== "string") {
    return res.status(400).json({ pesan: "refreshToken wajib diisi" });
  }
  await RefreshToken.update(
    { revoked: true },
    { where: { token: refreshToken } },
  );
  res.json({ pesan: "Logout berhasil" });
}

module.exports = { register, login, refresh, logout };
