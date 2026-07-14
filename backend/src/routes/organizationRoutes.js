const express = require("express");
const { requireAuth, authorize } = require("../auth/middleware");
const {
  getTeam,
  sendInvite,
  checkInvite,
  acceptInvite,
  acceptExisting,
  acceptTransfer,
  setupOrganization,
  removeTeamMember,
  rejoinOrganization,
  renameOrganization,
  leaveOrganization,
  deleteOrganization,
} = require("../controllers/organizationController");

const router = express.Router();

router.get("/team", requireAuth, getTeam);
router.post("/setup", requireAuth, setupOrganization);
router.post("/invite", requireAuth, authorize("ADMIN", "TEAM_LEAD"), sendInvite);
router.post("/invite/check", checkInvite);
router.post("/invite/accept", acceptInvite);
router.post("/invite/accept-existing", requireAuth, acceptExisting);
router.post("/invite/transfer", acceptTransfer);
router.delete("/team/:userId", requireAuth, removeTeamMember);
router.post("/rejoin", requireAuth, rejoinOrganization);
router.patch("/rename", requireAuth, renameOrganization);
router.post("/leave", requireAuth, leaveOrganization);
router.delete("/", requireAuth, deleteOrganization);

module.exports = router;
