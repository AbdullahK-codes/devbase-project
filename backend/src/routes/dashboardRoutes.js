const express = require("express");
const { requireAuth } = require("../auth/middleware");
const { getDashboardStats } = require("../controllers/dashboardController");

const router = express.Router();

router.use(requireAuth);

// FIX: Changed "/stats" to "/" so it matches the frontend's exact fetch URL
router.get("/", getDashboardStats);

module.exports = router;
