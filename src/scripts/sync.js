require("dotenv").config();
const { sequelize } = require("../models");

(async () => {
  try {
    await sequelize.sync();
    for (const model of Object.values(sequelize.models)) {
      await sequelize.query(
        `ALTER TABLE "${model.getTableName()}" ENABLE ROW LEVEL SECURITY;`,
      );
    }
    console.log("Semua tabel berhasil dibuat");
  } catch (err) {
    console.error("Gagal sync:", err.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
})();
