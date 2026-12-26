const router = require("express").Router();
const { auth, hanyaBendahara } = require("../middlewares/auth");
const c = require("../controllers/anggotaController");

router.use(auth, hanyaBendahara);
router.get("/", c.daftar);
router.get("/:id", c.detail);
router.post("/", c.tambah);
router.put("/:id", c.ubah);
router.delete("/:id", c.hapus);

module.exports = router;
