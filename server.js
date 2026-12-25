require("dotenv").config();
const app = require("./src/app");
const sequelize = require("./src/config/database");

const PORT = process.env.PORT || 3000;

sequelize
  .authenticate()
  .then(() => {
    console.log("Database terhubung");
    app.listen(PORT, () =>
      console.log(`Server jalan di http://localhost:${PORT}`),
    );
  })
  .catch((err) => console.error("Gagal konek database:", err.message));
