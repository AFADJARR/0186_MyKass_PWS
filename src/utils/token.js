const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");

const buatAccessToken = (user) =>
  jwt.sign(
    { id_users: user.id_users, peran: user.peran },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "15m" },
  );

const buatRefreshToken = (user) =>
  jwt.sign({ id_users: user.id_users }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: "7d",
    jwtid: randomUUID(),
  });

module.exports = { buatAccessToken, buatRefreshToken };
