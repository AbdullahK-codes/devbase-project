const mongoose = require("mongoose");
const Organization = require("../models/Organization");
const User = require("../models/User");
const Invitation = require("../models/Invitation");
const logActivity = require("../utils/activityLogger");
const crypto = require("crypto");
const { sendInviteEmail } = require("../utils/email");

const getTeam = async (req, res) => {
  try {
    const organization = await Organization.findById(
      req.organizationId,
    ).populate("members", "name email role");

    if (!organization) {
      return res.status(404).json({ message: "Organization not found" });
    }

    // Return members with pagination support
    const { page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 20));

    // FIX: Only fetch active users so soft-deleted users don't show up!
    const query = {
      organizationId: req.organizationId,
      isActive: { $ne: false }, // Catch both true and undefined
    };

    const members = await User.find(query)
      .select("name email role createdAt")
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    const total = await User.countDocuments(query);

    return res.status(200).json({
      message: "Team retrieved successfully",
      team: members, // FIX: Changed key from 'members' to 'team' to perfectly match the frontend parser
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

const sendInvite = async (req, res) => {
  try {
    const { email, role } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Check if user already exists in organization
    const existingUser = await User.findOne({
      email,
      organizationId: req.organizationId,
    });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User already exists in this organization" });
    }

    // Check if invitation already pending — rotate token and resend
    let invitation = await Invitation.findOne({
      email,
      organizationId: req.organizationId,
      status: "PENDING",
    });

    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    if (invitation) {
      invitation.token = hashedToken;
      invitation.invitedBy = req.userId;
      invitation.role = role || "DEVELOPER";
      await invitation.save();
    } else {
      invitation = await Invitation.create({
        email,
        organizationId: req.organizationId,
        invitedBy: req.userId,
        role: role || "DEVELOPER",
        token: hashedToken,
      });
    }

    // Log activity
    await logActivity({
      action: "INVITE",
      resourceType: "INVITATION",
      resourceId: invitation._id,
      userId: req.userId,
      organizationId: req.organizationId,
      details: {
        email: email,
        role: role || "DEVELOPER",
      },
    });

    // Generate invite link with raw token
    const inviteLink = `${process.env.FRONTEND_URL || "http://localhost:3000"}/accept-invite?token=${rawToken}`;

    // Send invite email
    const inviter = await User.findById(req.userId);
    const org = await Organization.findById(req.organizationId);
    await sendInviteEmail({
      email,
      inviteLink,
      invitedByName: inviter?.name || "Someone",
      organizationName: org?.name || "an organization",
    });

    return res.status(201).json({
      message: "Invitation sent successfully",
      invitation: {
        id: invitation._id,
        email: invitation.email,
        role: invitation.role,
        status: invitation.status,
      },
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const checkInvite = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ message: "Token is required" });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const invitation = await Invitation.findOne({
      token: hashedToken,
      status: "PENDING",
    });

    if (!invitation) {
      return res.status(404).json({ message: "Invalid or expired invitation" });
    }

    if (new Date() > invitation.expiresAt) {
      return res.status(400).json({ message: "Invitation has expired" });
    }

    const org = await Organization.findById(invitation.organizationId).select("name");
    const existingUser = await User.findOne({ email: invitation.email });

    return res.status(200).json({
      valid: true,
      email: invitation.email,
      registered: !!existingUser,
      organizationName: org?.name || "a workspace",
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const acceptInvite = async (req, res) => {
  try {
    const { token, name, password } = req.body;

    if (!token || !name || !password) {
      return res.status(400).json({
        message: "Token, name, and password are required",
      });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const invitation = await Invitation.findOne({
      token: hashedToken,
      status: "PENDING",
    });

    if (!invitation) {
      return res.status(404).json({ message: "Invalid or expired invitation" });
    }

    if (new Date() > invitation.expiresAt) {
      return res.status(400).json({ message: "Invitation has expired" });
    }

    // Check if Mongoose user with this email already exists
    const existingUser = await User.findOne({ email: invitation.email });

    if (existingUser && existingUser.organizationId && existingUser.organizationId.toString() !== invitation.organizationId.toString()) {
      // User belongs to a different org.
      // If soft-deleted (deleted account), don't show conflict — reactivate below.
      if (existingUser.isActive !== false) {
        const currentOrg = await Organization.findById(existingUser.organizationId).select("name");
        const newOrg = await Organization.findById(invitation.organizationId).select("name");
        return res.status(200).json({
          status: "has_org",
          currentOrg: currentOrg ? { id: currentOrg._id, name: currentOrg.name } : null,
          newOrg: newOrg ? { id: newOrg._id, name: newOrg.name } : null,
          token,
        });
      }
    }

    // Existing user with no org, or fresh user — proceed normally
    const { getAuth } = require("../auth");
    const auth = getAuth();

    let betterAuthUser;
    try {
      const result = await auth.api.signUpEmail({
        body: {
          email: invitation.email,
          password,
          name,
        },
        headers: req.headers,
      });
      betterAuthUser = result.user;
    } catch (signUpError) {
      // User may already have a BA account — look them up by email directly
      const mongoClient = mongoose.connection.getClient();
      const baUser = await mongoClient.db().collection("user").findOne({
        email: invitation.email.toLowerCase(),
      });
      if (baUser) {
        betterAuthUser = { id: baUser._id.toString() };
      } else {
        throw signUpError;
      }
    }

    // Mark BA user's email as verified so they can sign in immediately
    if (betterAuthUser) {
      try {
        const mongoClient = mongoose.connection.getClient();
        await mongoClient.db().collection("user").updateOne(
          { _id: betterAuthUser.id },
          { $set: { emailVerified: true } },
        );
      } catch (innerErr) {
        console.error("Failed to mark BA email as verified:", innerErr);
      }
    }

    let user = existingUser;
    if (!user) {
      user = await User.create({
        betterAuthId: betterAuthUser?.id,
        name,
        email: invitation.email,
        role: invitation.role,
        organizationId: invitation.organizationId,
        isActive: true,
      });
    } else {
      if (betterAuthUser) {
        user.betterAuthId = betterAuthUser.id;
      }
      user.name = name;
      user.role = invitation.role;
      user.organizationId = invitation.organizationId;
      user.isActive = true;
      await user.save();
    }

    await Organization.findByIdAndUpdate(invitation.organizationId, {
      $addToSet: { members: user._id },
    });

    invitation.status = "ACCEPTED";
    await invitation.save();

    await logActivity({
      action: "ACCEPT_INVITE",
      resourceType: "INVITATION",
      resourceId: invitation._id,
      userId: user._id,
      organizationId: invitation.organizationId,
      details: {
        email: user.email,
        role: user.role,
      },
    });

    return res.status(201).json({
      message: "Invitation accepted successfully. Please sign in.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const acceptExisting = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ message: "Token is required" });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const invitation = await Invitation.findOne({
      token: hashedToken,
      status: "PENDING",
    });

    if (!invitation) {
      return res.status(404).json({ message: "Invalid or expired invitation" });
    }

    if (new Date() > invitation.expiresAt) {
      return res.status(400).json({ message: "Invitation has expired" });
    }

    // Verify the session user's email matches the invitation email
    const sessionEmail = req.auth.user.email?.toLowerCase();
    if (sessionEmail !== invitation.email.toLowerCase()) {
      return res.status(403).json({
        message: "This invitation was sent to a different email address.",
      });
    }

    // Check for org conflict
    const existingUser = await User.findOne({ email: invitation.email });
    if (existingUser && existingUser.organizationId && existingUser.organizationId.toString() !== invitation.organizationId.toString()) {
      if (existingUser.isActive !== false) {
        const currentOrg = await Organization.findById(existingUser.organizationId).select("name");
        const newOrg = await Organization.findById(invitation.organizationId).select("name");
        return res.status(200).json({
          status: "has_org",
          currentOrg: currentOrg ? { id: currentOrg._id, name: currentOrg.name } : null,
          newOrg: newOrg ? { id: newOrg._id, name: newOrg.name } : null,
          token,
        });
      }
    }

    // No conflict — add user to the org directly
    let user = existingUser;
    if (!user) {
      user = await User.create({
        betterAuthId: req.auth.user.id,
        name: req.auth.user.name,
        email: invitation.email,
        role: invitation.role,
        organizationId: invitation.organizationId,
        isActive: true,
      });
    } else {
      user.betterAuthId = req.auth.user.id;
      user.name = req.auth.user.name;
      user.role = invitation.role;
      user.organizationId = invitation.organizationId;
      user.isActive = true;
      await user.save();
    }

    await Organization.findByIdAndUpdate(invitation.organizationId, {
      $addToSet: { members: user._id },
    });

    invitation.status = "ACCEPTED";
    await invitation.save();

    await logActivity({
      action: "ACCEPT_INVITE",
      resourceType: "INVITATION",
      resourceId: invitation._id,
      userId: user._id,
      organizationId: invitation.organizationId,
      details: { email: user.email, role: user.role },
    });

    return res.status(200).json({
      message: "Invitation accepted",
      organization: { id: invitation.organizationId },
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const acceptTransfer = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ message: "Token is required" });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const invitation = await Invitation.findOne({
      token: hashedToken,
      status: "PENDING",
    });

    if (!invitation) {
      return res.status(404).json({ message: "Invalid or expired invitation" });
    }

    if (new Date() > invitation.expiresAt) {
      return res.status(400).json({ message: "Invitation has expired" });
    }

    // Find user by invitation email (works even if user has no active session,
    // e.g. deleted account re-registering)
    const user = await User.findOne({ email: invitation.email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const oldOrgId = user.organizationId;

    // Remove from old org's members list
    if (oldOrgId) {
      await Organization.findByIdAndUpdate(oldOrgId, {
        $pull: { members: user._id },
      });
    }

    // Add to new org
    user.organizationId = invitation.organizationId;
    user.role = invitation.role;
    await user.save();

    await Organization.findByIdAndUpdate(invitation.organizationId, {
      $addToSet: { members: user._id },
    });

    invitation.status = "ACCEPTED";
    await invitation.save();

    await logActivity({
      action: "ACCEPT_INVITE",
      resourceType: "INVITATION",
      resourceId: invitation._id,
      userId: user._id,
      organizationId: invitation.organizationId,
      details: {
        email: user.email,
        role: user.role,
        note: "Transferred from previous organization",
      },
    });

    return res.status(200).json({
      message: "Switched to new organization",
      organization: { id: invitation.organizationId },
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const setupOrganization = async (req, res) => {
  try {
    const { name, skipHasOrgCheck } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Organization name is required" });
    }

    const baUserId = req.auth.user.id;
    let user = await User.findOne({ betterAuthId: baUserId });
    if (!user) {
      // Account was soft-deleted — check by email
      user = await User.findOne({ email: req.auth.user.email });
      if (user) {
        if (user.organizationId && !skipHasOrgCheck) {
          let org = null;
          const orgDoc = await Organization.findById(user.organizationId).select("name");
          if (orgDoc) {
            org = { id: orgDoc._id, name: orgDoc.name };
          }
          return res.status(200).json({
            status: "has_org",
            organization: org,
          });
        }
        // skipHasOrgCheck — clear old org link and create fresh
        if (user.organizationId) {
          await Organization.findByIdAndUpdate(user.organizationId, {
            $pull: { members: user._id },
          });
          user.organizationId = null;
        }
        user.betterAuthId = baUserId;
        user.isActive = true;
        user.role = "DEVELOPER";
        await user.save();
        // Falls through to org creation below
      } else {
        user = new User({
          betterAuthId: baUserId,
          name: req.auth.user.name,
          email: req.auth.user.email,
        });
      }
    }

    if (!skipHasOrgCheck) {
      const existingOrg = await Organization.findOne({ createdBy: user._id });
      if (existingOrg) {
        return res.status(200).json({
          status: "has_org",
          organization: { id: existingOrg._id, name: existingOrg.name },
        });
      }
    }

    user.role = "ADMIN";
    await user.save();

    const organization = await Organization.create({
      name,
      createdBy: user._id,
      members: [user._id],
    });

    user.organizationId = organization._id;
    await user.save();

    return res.status(201).json({
      message: "Organization created successfully",
      organization: {
        id: organization._id,
        name: organization.name,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Server error" });
  }
};

const removeTeamMember = async (req, res) => {
  try {
    const { userId } = req.params;

    // 1. Self-Protection: Prevent removing yourself
    if (userId === req.userId.toString()) {
      return res.status(400).json({ message: "You cannot remove yourself." });
    }

    // Only admins can remove members
    if (req.userRole !== "ADMIN") {
      return res
        .status(403)
        .json({ message: "Only admins can remove team members" });
    }

    const userToRemove = await User.findById(userId);
    if (!userToRemove) {
      return res.status(404).json({ message: "User not found" });
    }

    // Security Check: Ensure the user belongs to the admin's organization
    if (
      userToRemove.organizationId.toString() !== req.organizationId.toString()
    ) {
      return res
        .status(403)
        .json({ message: "User does not belong to your organization" });
    }

    const userName = userToRemove.name;

    // 2. THE EVICTION: Strip them of their organization and reset their role
    userToRemove.organizationId = null;
    userToRemove.role = "DEVELOPER"; // Demote them to base level
    await userToRemove.save();

    // 3. Remove them from the Organization's members array
    await Organization.findByIdAndUpdate(req.organizationId, {
      $pull: { members: userId },
    });

    // 4. Log the activity for the Admin's Audit Log
    await logActivity({
      action: "DELETE",
      resourceType: "USER",
      resourceId: userId,
      userId: req.userId,
      organizationId: req.organizationId,
      details: {
        title: `Removed ${userName} from the workspace`,
      },
    });

    return res
      .status(200)
      .json({ message: "Team member removed successfully" });
  } catch (error) {
    console.error("Remove Member Error:", error);
    return res
      .status(500)
      .json({ message: "Server error removing team member" });
  }
};

const rejoinOrganization = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.auth.user.email });

    if (!user || !user.organizationId) {
      return res.status(400).json({ message: "No previous organization found to rejoin" });
    }

    user.betterAuthId = req.auth.user.id;
    user.name = req.auth.user.name;
    user.isActive = true;
    await user.save();

    return res.status(200).json({
      message: "Rejoined organization",
      organization: { id: user.organizationId },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Server error" });
  }
};

const renameOrganization = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Organization name is required" });
    }

    if (req.userRole !== "ADMIN") {
      return res.status(403).json({ message: "Only admins can rename the organization" });
    }

    const org = await Organization.findByIdAndUpdate(
      req.organizationId,
      { name: name.trim() },
      { new: true },
    );

    if (!org) {
      return res.status(404).json({ message: "Organization not found" });
    }

    return res.status(200).json({
      message: "Organization renamed",
      organization: { id: org._id, name: org.name },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Server error" });
  }
};

const leaveOrganization = async (req, res) => {
  try {
    if (req.userRole === "ADMIN") {
      return res.status(403).json({ message: "Admins cannot leave. Transfer ownership or delete the org first." });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const orgId = user.organizationId;

    user.organizationId = null;
    user.role = "DEVELOPER";
    await user.save();

    await Organization.findByIdAndUpdate(orgId, {
      $pull: { members: user._id },
    });

    return res.status(200).json({ message: "Left organization" });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Server error" });
  }
};

const deleteOrganization = async (req, res) => {
  try {
    if (req.userRole !== "ADMIN") {
      return res.status(403).json({ message: "Only admins can delete the organization" });
    }

    const org = await Organization.findById(req.organizationId);
    if (!org) {
      return res.status(404).json({ message: "Organization not found" });
    }

    // Remove org reference from all members
    await User.updateMany(
      { organizationId: req.organizationId },
      { $set: { organizationId: null, role: "DEVELOPER" } },
    );

    // Delete the org document
    await Organization.findByIdAndDelete(req.organizationId);

    return res.status(200).json({ message: "Organization deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Server error" });
  }
};

module.exports = {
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
};
