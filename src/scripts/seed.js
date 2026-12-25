require("dotenv").config();
const bcrypt = require("bcryptjs");
const { sequelize, User } = require("../models");

(async () => {
  try {
    const { BENDAHARA_NAMA, BENDAHARA_EMAIL, BENDAHARA_PASSWORD } = process.env;
    if (!BENDAHARA_NAMA || !BENDAHARA_EMAIL || !BENDAHARA_PASSWORD) {
      throw new Error("Data BENDAHARA di .env belum lengkap");
    }
    const [, baru] = await User.findOrCreate({
      where: { email: BENDAHARA_EMAIL.toLowerCase() },
      defaults: {
        nama: BENDAHARA_NAMA,
        password: await bcrypt.hash(BENDAHARA_PASSWORD, 10),
        peran: "Bendahara",
      },
    });
    console.log(baru ? "Bendahara berhasil dibuat" : "Bendahara sudah ada");
  } catch (err) {
    console.error("Gagal seed:", err.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
})();
