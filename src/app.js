const express = require("express");
const cors = require("cors");
const errorHandler = require("./middlewares/errorHandler");
const authRoutes = require("./routes/authRoutes");
const kategoriRoutes = require("./routes/kategoriRoutes");
const iuranRoutes = require("./routes/iuranRoutes");
const pembayaranRoutes = require("./routes/pembayaranRoutes");
const pengeluaranRoutes = require("./routes/pengeluaranRoutes");
const ringkasanRoutes = require("./routes/ringkasanRoutes");
const anggotaRoutes = require("./routes/anggotaRoutes");
const swaggerUi = require("swagger-ui-express");
const swaggerDocument = require("./docs/swagger");
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/iuran", iuranRoutes);
app.use("/api/kategori", kategoriRoutes);
app.use("/api/pembayaran", pembayaranRoutes);
app.use("/api/pengeluaran", pengeluaranRoutes);
app.use("/api/ringkasan", ringkasanRoutes);
app.use("/api/anggota", anggotaRoutes);
app.get("/api/ping", (req, res) => res.json({ pesan: "pong" }));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use((req, res) =>
  res.status(404).json({ pesan: "Endpoint tidak ditemukan" }),
);
app.use(errorHandler);

module.exports = app;
