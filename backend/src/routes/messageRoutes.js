const express = require("express");
const { requireAuth } = require("../auth/middleware");
const { getMessages } = require("../controllers/messageController");

const router = express.Router();

router.get("/", requireAuth, getMessages);

module.exports = router;
