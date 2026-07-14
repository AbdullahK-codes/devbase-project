const express = require("express");
const { requireAuth } = require("../auth/middleware");
const {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  updateIncidentStatus,
  deleteIncident,
  addComment,
} = require("../controllers/incidentController");

const router = express.Router();

router.use(requireAuth);

router.post("/", createIncident);
router.get("/", getIncidents);
router.get("/:id", getIncidentById);
router.patch("/:id", updateIncident);
router.patch("/:id/status", updateIncidentStatus);
router.delete("/:id", deleteIncident);
router.post("/:id/comments", addComment);

module.exports = router;
