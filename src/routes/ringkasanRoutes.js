const router = require("express").Router();
const { auth } = require("../middlewares/auth");
const { ringkasan } = require("../controllers/ringkasanController");

router.get("/", auth, ringkasan);

module.exports = router;
