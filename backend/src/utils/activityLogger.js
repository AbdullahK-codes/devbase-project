// src/utils/activityLogger.js
const ActivityLog = require("../models/ActivityLog");

/**
 * Utility to silently log activities without breaking the main request
 */
const logActivity = async ({
  action,
  resourceType,
  resourceId,
  userId,
  organizationId,
  details,
}) => {
  try {
    await ActivityLog.create({
      action,
      resourceType,
      resourceId,
      userId,
      organizationId,
      details, // This is the magic object the frontend needs!
    });
  } catch (error) {
    // We catch the error so if logging fails, the user's main action still succeeds
    console.error("Failed to log activity:", error);
  }
};

module.exports = logActivity;
