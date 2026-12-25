const jwt = require("jsonwebtoken");

function auth(req, res, next) {
  const [tipe, token] = (req.headers.authorization || "").split(" ");
  if (tipe !== "Bearer" || !token) {
    return res.status(401).json({ pesan: "Token tidak ada" });
  }
  try {
    req.user = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    next();
  } catch {
    res.status(401).json({ pesan: "Token tidak valid atau kedaluwarsa" });
  }
}

function hanyaBendahara(req, res, next) {
  if (req.user.peran !== "Bendahara") {
    return res
      .status(403)
      .json({ pesan: "Hanya Bendahara yang boleh mengakses" });
  }
  next();
}

module.exports = { auth, hanyaBendahara };
