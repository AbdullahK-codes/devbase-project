const Incident = require("../models/Incident");
const Comment = require("../models/Comment");
const User = require("../models/User");
const logActivity = require("../utils/activityLogger");
const { createNotification } = require("../utils/notificationHelper");
const { parseMentions, resolveMentions } = require("../utils/mentions");
const { transformUser } = require("../utils/userTransform");

const createIncident = async (req, res) => {
  try {
    const { title, description, severity, status } = req.body;

    if (!title || !description) {
      return res
        .status(400)
        .json({ message: "Title and description are required" });
    }

    const incident = await Incident.create({
      title,
      description,
      severity: severity || "MEDIUM",
      status: status || "OPEN",
      createdBy: req.userId,
      organizationId: req.organizationId,
    });

    // LOG ACTIVITY
    await logActivity({
      action: "CREATE",
      resourceType: "INCIDENT",
      resourceId: incident._id,
      userId: req.userId,
      organizationId: req.organizationId,
      details: {
        title: incident.title,
        severity: incident.severity,
      },
    });

    return res.status(201).json({
      message: "Incident created successfully",
      incident: {
        ...(
          await incident.populate("createdBy", "name email isActive")
        ).toObject(),
        createdBy: transformUser(incident.createdBy),
      },
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const getIncidents = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, severity } = req.query;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    let query = { organizationId: req.organizationId };

    if (status) query.status = status;
    if (severity) query.severity = severity;

    const incidents = await Incident.find(query)
      .populate("createdBy", "name email isActive")
      .populate("assignedTo", "name email isActive")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Incident.countDocuments(query);

    return res.status(200).json({
      message: "Incidents retrieved successfully",
      incidents: incidents.map((incident) => ({
        ...incident.toObject(),
        createdBy: transformUser(incident.createdBy),
        assignedTo: transformUser(incident.assignedTo),
      })),
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const getIncidentById = async (req, res) => {
  try {
    const { id } = req.params;

    const incident = await Incident.findById(id)
      .populate("createdBy", "name email isActive")
      .populate("assignedTo", "name email isActive")
      .populate("organizationId", "name");

    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    if (
      incident.organizationId._id.toString() !== req.organizationId.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    const comments = await Comment.find({ incidentId: id })
      .populate("createdBy", "name email isActive")
      .sort({ createdAt: 1 });

    return res.status(200).json({
      message: "Incident retrieved successfully",
      incident: {
        ...incident.toObject(),
        createdBy: transformUser(incident.createdBy),
        assignedTo: transformUser(incident.assignedTo),
      },
      comments: comments.map((comment) => ({
        ...comment.toObject(),
        createdBy: transformUser(comment.createdBy),
      })),
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const updateIncident = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      severity,
      rootCause,
      resolutionSteps,
      assignedTo,
    } = req.body;

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    if (incident.organizationId.toString() !== req.organizationId.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (
      incident.createdBy.toString() !== req.userId.toString() &&
      !["ADMIN", "TEAM_LEAD"].includes(req.userRole)
    ) {
      return res.status(403).json({
        message: "You do not have permission to update this incident",
      });
    }

    const previousAssignee = incident.assignedTo;

    if (title) incident.title = title;
    if (description) incident.description = description;
    if (severity) incident.severity = severity;
    if (rootCause !== undefined) incident.rootCause = rootCause;
    if (resolutionSteps !== undefined)
      incident.resolutionSteps = resolutionSteps;
    if (assignedTo !== undefined) incident.assignedTo = assignedTo;

    await incident.save();

    // Notify new assignee
    if (
      assignedTo &&
      assignedTo.toString() !== (previousAssignee || "").toString()
    ) {
      const assigner = await User.findById(req.userId).select("name");
      const notification = await createNotification({
        userId: assignedTo,
        type: "INCIDENT_ASSIGNED",
        message: `${assigner.name} assigned you to: ${incident.title}`,
        resourceType: "INCIDENT",
        resourceId: incident._id,
        organizationId: req.organizationId,
      });
      const io2 = req.app.get("io");
      if (notification && io2) {
        io2.to(`org:${req.organizationId}`).emit("notification", {
          userId: assignedTo.toString(),
          notification,
        });
      }
    }

    const io = req.app.get("io");
    if (io) {
      io.to(`org:${req.organizationId}`).emit("incident:updated", {
        incidentId: incident._id,
        status: incident.status,
        assignedTo: incident.assignedTo,
      });
    }

    // LOG ACTIVITY
    await logActivity({
      action: "UPDATE",
      resourceType: "INCIDENT",
      resourceId: incident._id,
      userId: req.userId,
      organizationId: req.organizationId,
      details: {
        title: incident.title,
        severity: incident.severity,
      },
    });

    return res.status(200).json({
      message: "Incident updated successfully",
      incident: await incident
        .populate("createdBy", "name email")
        .populate("assignedTo", "name email"),
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const updateIncidentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    const validStatuses = ["OPEN", "INVESTIGATING", "FIXED", "CLOSED"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    if (incident.organizationId.toString() !== req.organizationId.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }

    incident.status = status;
    await incident.save();

    const io = req.app.get("io");
    if (io) {
      io.to(`org:${req.organizationId}`).emit("incident:updated", {
        incidentId: incident._id,
        status: incident.status,
      });
    }

    // Notify incident creator (if updater is not the creator)
    if (incident.createdBy.toString() !== req.userId.toString()) {
      const updater = await User.findById(req.userId).select("name");
      const notification = await createNotification({
        userId: incident.createdBy,
        type: "INCIDENT_UPDATED",
        message: `${updater.name} changed status to ${status} on: ${incident.title}`,
        resourceType: "INCIDENT",
        resourceId: incident._id,
        organizationId: req.organizationId,
      });
      if (notification && io) {
        io.to(`org:${req.organizationId}`).emit("notification", {
          userId: incident.createdBy.toString(),
          notification,
        });
      }
    }

    // LOG ACTIVITY
    await logActivity({
      action: "UPDATE",
      resourceType: "INCIDENT",
      resourceId: incident._id,
      userId: req.userId,
      organizationId: req.organizationId,
      details: {
        title: incident.title,
        status: incident.status,
      },
    });

    return res.status(200).json({
      message: "Incident status updated successfully",
      incident: await incident.populate("createdBy", "name email"),
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const deleteIncident = async (req, res) => {
  try {
    const { id } = req.params;

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    if (incident.organizationId.toString() !== req.organizationId.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (!["ADMIN", "TEAM_LEAD"].includes(req.userRole)) {
      return res.status(403).json({
        message: "You do not have permission to delete this incident",
      });
    }

    const incidentTitle = incident.title; // Save title before deleting

    await Comment.deleteMany({ incidentId: id });
    await Incident.findByIdAndDelete(id);

    // LOG ACTIVITY
    await logActivity({
      action: "DELETE",
      resourceType: "INCIDENT",
      resourceId: null, // It's deleted, so no ID anymore
      userId: req.userId,
      organizationId: req.organizationId,
      details: {
        title: incidentTitle,
      },
    });

    return res.status(200).json({ message: "Incident deleted successfully" });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: "Comment content is required" });
    }

    const incident = await Incident.findById(id);
    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    if (incident.organizationId.toString() !== req.organizationId.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }

    const comment = await Comment.create({
      content,
      incidentId: id,
      createdBy: req.userId,
      organizationId: req.organizationId,
    });

    // Notify incident author (if commenter is not the author)
    if (incident.createdBy.toString() !== req.userId.toString()) {
      const commenter = await User.findById(req.userId).select("name");
      const notification = await createNotification({
        userId: incident.createdBy,
        type: "COMMENT",
        message: `${commenter.name} commented on: ${incident.title}`,
        resourceType: "INCIDENT",
        resourceId: incident._id,
        organizationId: req.organizationId,
      });
      const io2 = req.app.get("io");
      if (notification && io2) {
        io2.to(`org:${req.organizationId}`).emit("notification", {
          userId: incident.createdBy.toString(),
          notification,
        });
      }
    }

    const populatedComment = await comment.populate("createdBy", "name email isActive");

    const io = req.app.get("io");

    // Emit live comment event to org room
    if (io) {
      io.to(`org:${req.organizationId}`).emit("comment:new", {
        incidentId: id,
        comment: {
          ...populatedComment.toObject(),
          createdBy: populatedComment.createdBy,
        },
      });
    }

    // Parse @mentions and notify mentioned users
    const mentionedNames = parseMentions(content);
    if (mentionedNames.length > 0) {
      const mentionedUsers = await resolveMentions(
        mentionedNames,
        req.organizationId,
        req.userId,
      );
      const commenter = await User.findById(req.userId).select("name");
      for (const mentioned of mentionedUsers) {
        const notification = await createNotification({
          userId: mentioned._id,
          type: "MENTION",
          message: `${commenter.name} mentioned you in a comment on: ${incident.title}`,
          resourceType: "COMMENT",
          resourceId: comment._id,
          organizationId: req.organizationId,
        });
        if (notification && io) {
          io.to(`org:${req.organizationId}`).emit("notification", {
            userId: mentioned._id.toString(),
            notification,
          });
        }
      }
    }

    // LOG ACTIVITY
    await logActivity({
      action: "CREATE",
      resourceType: "COMMENT",
      resourceId: comment._id,
      userId: req.userId,
      organizationId: req.organizationId,
      details: {
        title: `Commented on: ${incident.title}`,
        message: content.substring(0, 50) + (content.length > 50 ? "..." : ""),
      },
    });

    return res.status(201).json({
      message: "Comment added successfully",
      comment: await comment.populate("createdBy", "name email"),
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

module.exports = {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  updateIncidentStatus,
  deleteIncident,
  addComment,
};
