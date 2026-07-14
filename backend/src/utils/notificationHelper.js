const Notification = require("../models/Notification");

const createNotification = async ({
  userId,
  type,
  message,
  resourceType,
  resourceId,
  organizationId,
}) => {
  try {
    const notification = await Notification.create({
      userId,
      type,
      message,
      resourceType,
      resourceId,
      organizationId,
    });
    return notification;
  } catch (error) {
    console.error("Failed to create notification:", error);
    return null;
  }
};

module.exports = { createNotification };
