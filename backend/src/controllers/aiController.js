const { getDailySummary } = require("../services/aiService");

const getDailySummaryHandler = async (req, res) => {
  try {
    const bypassCache = req.query.refresh === "true";
    const data = await getDailySummary(req.organizationId, bypassCache);

    return res.status(200).json({
      message: data.available
        ? "Daily summary generated successfully"
        : "No data available today",
      ...data,
    });
  } catch (error) {
    console.error("AI daily summary error:", error);
    return res.status(503).json({
      message: "AI summary is temporarily unavailable",
      available: false,
      error: error.message,
    });
  }
};

module.exports = { getDailySummaryHandler };
