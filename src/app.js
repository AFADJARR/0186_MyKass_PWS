const express = require("express");
const cors = require("cors");
const errorHandler = require("./middlewares/errorHandler");
const authRoutes = require("./routes/authRoutes");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/ping", (req, res) => res.json({ pesan: "pong" }));
app.use((req, res) =>
  res.status(404).json({ pesan: "Endpoint tidak ditemukan" }),
);
app.use(errorHandler);
app.use("/api/auth", authRoutes);

module.exports = app;
