const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: [
        "CREATE",
        "UPDATE",
        "DELETE",
        "LOGIN",
        "LOGOUT",
        "INVITE",
        "ACCEPT_INVITE",
        "DELETE_ACCOUNT",
      ],
      required: true,
    },
    resourceType: {
      type: String,
      enum: [
        "USER",
        "ARTICLE",
        "INCIDENT",
        "COMMENT",
        "ORGANIZATION",
        "INVITATION",
      ],
    },
    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("ActivityLog", activityLogSchema);
