const mongoose = require("mongoose");
const { getAuth } = require("../auth");
const User = require("../models/User");
const Organization = require("../models/Organization");
const crypto = require("crypto");

const getMe = async (req, res) => {
  let organizationName = null;
  if (req.organizationId) {
    const org = await Organization.findById(req.organizationId).select("name");
    organizationName = org?.name || null;
  }

  return res.status(200).json({
    user: {
      id: req.userId,
      name: req.auth.user.name,
      email: req.auth.user.email,
      role: req.userRole,
      organizationId: req.organizationId,
      organizationName,
      emailVerified: req.auth.user.emailVerified,
      twoFactorEnabled: req.auth.user.twoFactorEnabled || false,
    },
  });
};

const MIGRATION_CONFLICT_CODES = ["USER_ALREADY_EXISTS"];

const migrateUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res.status(404).json({ message: "User not found in database" });
    }

    const auth = getAuth();

    const result = await auth.api.signUpEmail({
      body: {
        email,
        password,
        name: existingUser.name,
      },
      headers: req.headers,
    });

    // Mark BA user's email as verified so they can sign in immediately
    const mongoClient = mongoose.connection.getClient();
    await mongoClient.db().collection("user").updateOne(
      { _id: result.user.id },
      { $set: { emailVerified: true } },
    );

    await User.findOneAndUpdate(
      { email },
      { $set: { betterAuthId: result.user.id, isActive: true } },
    );

    return res.status(201).json({
      message: "Account migrated. Please sign in.",
    });
  } catch (error) {
    const baError = error?.body || error;
    if (
      MIGRATION_CONFLICT_CODES.includes(baError?.code) ||
      error?.code === "USER_ALREADY_EXISTS" ||
      error?.status === 409
    ) {
      return res.status(409).json({ message: "Account already migrated" });
    }
    return res.status(500).json({ message: "Migration failed. Try resetting your password." });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.json({ status: true, message: "If this email exists, you will receive a reset link." });
    }

    const existingUser = await User.findOne({ email });
    const auth = getAuth();

    if (existingUser && !existingUser.betterAuthId) {
      const tempPassword = crypto.randomBytes(16).toString("hex");
      const result = await auth.api.signUpEmail({
        body: { email, password: tempPassword, name: existingUser.name },
        headers: req.headers,
      });
      existingUser.betterAuthId = result.user.id;
      await existingUser.save();
    }

    await auth.api.requestPasswordReset({ body: { email }, headers: req.headers });

    return res.json({ status: true, message: "If this email exists, you will receive a reset link." });
  } catch {
    return res.json({ status: true, message: "If this email exists, you will receive a reset link." });
  }
};

const deleteAccount = async (req, res) => {
  try {
    const auth = getAuth();
    const betterAuthUserId = req.auth.user.id;

    // Delete Better Auth user first — if this fails, Mongoose user stays intact
    await auth.api.deleteUser({
      body: { userId: betterAuthUserId },
      headers: req.headers,
    });

    // Soft-delete Mongoose user — keep the document so all resources
    // (articles, messages, comments, activity logs) still have a valid reference
    await User.findOneAndUpdate(
      { betterAuthId: betterAuthUserId },
      { $set: { betterAuthId: null, isActive: false } },
    );

    // Clear all Better Auth cookies so middleware doesn't redirect back into dashboard
    const cookieOpts = { path: "/", httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" };
    ["better-auth.session_token", "better-auth.session_data", "better-auth.account_data", "better-auth.dont_remember"].forEach(
      (name) => res.clearCookie(name, cookieOpts),
    );

    return res.status(200).json({ message: "Account deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to delete account" });
  }
};

module.exports = { getMe, migrateUser, forgotPassword, deleteAccount };
