const router = require("express").Router();
const { auth, hanyaBendahara } = require("../middlewares/auth");
const c = require("../controllers/pengeluaranController");

router.use(auth);
router.get("/", c.daftar);
router.get("/:id", c.detail);
router.post("/", hanyaBendahara, c.tambah);
router.put("/:id", hanyaBendahara, c.ubah);
router.delete("/:id", hanyaBendahara, c.hapus);

module.exports = router;
