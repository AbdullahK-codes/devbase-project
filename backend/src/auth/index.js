const mongoose = require("mongoose");
const User = require("../models/User");
const {
  sendVerificationEmail,
  sendPasswordResetEmail,
} = require("../utils/email");

let auth = null;
let handler = null;

async function initAuth() {
  const { betterAuth } = await import("better-auth");
  const { mongodbAdapter } = await import("@better-auth/mongo-adapter");
  const { twoFactor } = await import("better-auth/plugins/two-factor");
  const { admin } = await import("better-auth/plugins/admin");
  const { toNodeHandler } = await import("better-auth/node");

  const mongoClient = mongoose.connection.getClient();
  const db = mongoClient.db();
  const baseURL = (process.env.BACKEND_URL || "http://localhost:5650") + "/api/auth";
  const frontendURL = process.env.FRONTEND_URL || "http://localhost:3000";

  auth = betterAuth({
    database: mongodbAdapter(db),
    baseURL,
    trustedOrigins: [frontendURL],
    databaseHooks: {
      user: {
        update: {
          // Keep the Mongoose `users` record's display name in sync with
          // Better Auth. `/auth/me` reads the Better Auth user while
          // `/organization/team` reads the Mongoose user; without this sync,
          // a name change in settings leaves the org page showing the old name.
          after: async (user) => {
            const betterAuthId = user?.id ?? (user?._id ? String(user._id) : null);
            if (!betterAuthId) return;
            if (typeof user?.name !== "string" || !user.name.trim()) return;
            await User.findOneAndUpdate(
              { betterAuthId },
              { $set: { name: user.name } },
            );
          },
        },
      },
    },
    user: {
      changeEmail: {
        enabled: true,
        updateEmailWithoutVerification: false,
      },
      deleteUser: {
        enabled: true,
      },
      additionalFields: {
        role: {
          type: "string",
          defaultValue: "DEVELOPER",
        },
        organizationId: {
          type: "string",
          required: false,
        },
        isActive: {
          type: "boolean",
          defaultValue: true,
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
      freshAge: 0,
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      sendResetPassword: async ({ user, url }) => {
        await sendPasswordResetEmail({ email: user.email, url });
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: false,
      autoSignInAfterVerification: true,
      redirectToAfterVerification: `${frontendURL}/register?setup=true`,
      sendVerificationEmail: async ({ user, url }) => {
        await sendVerificationEmail({ email: user.email, url });
      },
    },
    plugins: [
      twoFactor({
        issuer: "DevBase",
      }),
      admin(),
    ],
  });

  handler = toNodeHandler(auth);

  return auth;
}

function getAuth() {
  if (!auth) {
    throw new Error(
      "Better Auth not initialized. Call initAuth() after DB connection.",
    );
  }
  return auth;
}

function getHandler() {
  if (!handler) {
    throw new Error(
      "Better Auth handler not initialized. Call initAuth() first.",
    );
  }
  return handler;
}

module.exports = { initAuth, getAuth, getHandler };
