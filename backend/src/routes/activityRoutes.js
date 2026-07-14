// src/routes/activityRoutes.js
const express = require("express");
const { requireAuth } = require("../auth/middleware");
const { getActivities } = require("../controllers/activityController");

const router = express.Router();

router.get("/", requireAuth, getActivities);

module.exports = router;
