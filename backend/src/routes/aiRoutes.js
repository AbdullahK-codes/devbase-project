const express = require("express");
const { requireAuth } = require("../auth/middleware");
const { getDailySummaryHandler } = require("../controllers/aiController");

const router = express.Router();

router.get("/daily-summary", requireAuth, getDailySummaryHandler);

module.exports = router;
