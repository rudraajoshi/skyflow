const express = require("express");
const { addHistory, getHistory } = require("../controllers/historyController");
const router = express.Router();

router.post("/", addHistory);
router.get("/", getHistory);

module.exports = router;
