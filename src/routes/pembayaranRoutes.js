const router = require("express").Router();
const { auth, hanyaBendahara } = require("../middlewares/auth");
const c = require("../controllers/pembayaranController");

router.use(auth);
router.get("/", c.daftar);
router.get("/:id", c.detail);
router.post("/", hanyaBendahara, c.tambah);
router.put("/:id/bukti", c.unggahBukti);
router.put("/:id/verifikasi", hanyaBendahara, c.verifikasi);
router.put("/:id/tunai", hanyaBendahara, c.tunai);
router.delete("/:id", hanyaBendahara, c.hapus);
router.put("/:id", hanyaBendahara, c.ubah);

module.exports = router;
