const express = require("express");
const { updateTrend, getTrends } = require("../controllers/trendCont");
const router = express.Router();

router.post("/", updateTrend);
router.get("/", getTrends);

module.exports = router;
