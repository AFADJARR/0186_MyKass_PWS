function errorHandler(err, req, res, next) {
  if (err.name === "SequelizeUniqueConstraintError") {
    return res.status(409).json({ pesan: "Data sudah ada" });
  }
  if (err.name === "SequelizeForeignKeyConstraintError") {
    return res
      .status(409)
      .json({ pesan: "Data masih dipakai atau relasi tidak valid" });
  }
  if (err.name === "SequelizeValidationError") {
    return res.status(400).json({ pesan: err.errors[0].message });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ pesan: "Format JSON tidak valid" });
  }
  console.error(err);
  res.status(500).json({ pesan: "Terjadi kesalahan pada server" });
}

module.exports = errorHandler;
