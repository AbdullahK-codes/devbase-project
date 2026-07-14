const Incident = require("../models/Incident");
const Article = require("../models/Article");
const User = require("../models/User");

const getDashboardStats = async (req, res) => {
  try {
    const organizationId = req.organizationId;

    // Get statistics
    const openIncidents = await Incident.countDocuments({
      organizationId,
      status: "OPEN",
    });

    const activeUsers = await User.countDocuments({
      organizationId,
      isActive: true,
    });

    const recentArticlesCount = await Article.countDocuments({
      organizationId,
    });

    const criticalIncidents = await Incident.countDocuments({
      organizationId,
      severity: "CRITICAL",
      status: { $in: ["OPEN", "INVESTIGATING"] },
    });

    // Get recent incidents (last 5)
    const recentIncidents = await Incident.find({ organizationId })
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .limit(5)
      .select("id title severity status createdAt");

    return res.status(200).json({
      message: "Dashboard stats retrieved successfully",
      stats: {
        openIncidents,
        activeUsers,
        recentArticlesCount,
        criticalIncidents,
      },
      recentIncidents,
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
};
