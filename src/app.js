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
const halamanDocs = require("./docs/halaman");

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
app.get("/", (req, res) => res.redirect("/api-docs"));
app.get("/api-docs", (req, res) => res.send(halamanDocs));
app.use((req, res) =>
  res.status(404).json({ pesan: "Endpoint tidak ditemukan" }),
);
app.use(errorHandler);

module.exports = app;
