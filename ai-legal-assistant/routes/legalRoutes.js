const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");

const {
  uploadDocument,
  getDocument,
  chat,
  history
} = require("../controllers/legalController");

router.post("/upload", upload.single("file"), uploadDocument);
router.post("/chat", chat);
router.get("/history", history);
router.get("/:id", getDocument);

module.exports = router;