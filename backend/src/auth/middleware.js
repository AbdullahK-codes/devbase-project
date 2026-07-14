const { getAuth } = require("./index");
const User = require("../models/User");
const Organization = require("../models/Organization");

const requireAuth = async (req, res, next) => {
  try {
    const auth = getAuth();
    const session = await auth.api.getSession({
      headers: req.headers,
    });

    if (!session) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const dbUser = await User.findOne({
      betterAuthId: session.user.id,
    });

    req.auth = session;
    req.userId = dbUser ? dbUser._id.toString() : session.user.id;
    req.organizationId = dbUser?.organizationId || null;
    req.userRole = dbUser?.role || session.user.role || "DEVELOPER";

    // If user has an org but it no longer exists (e.g. admin deleted it),
    // clear the stale reference so subsequent requests are handled correctly.
    if (req.organizationId) {
      const orgExists = await Organization.exists({ _id: req.organizationId });
      if (!orgExists && dbUser) {
        dbUser.organizationId = null;
        dbUser.role = "DEVELOPER";
        await dbUser.save();
        req.organizationId = null;
        req.userRole = "DEVELOPER";
      }
    }

    next();
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized" });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.auth || !roles.includes(req.userRole)) {
      return res.status(403).json({
        message: "You do not have permission to perform this action",
      });
    }
    next();
  };
};

module.exports = { requireAuth, authorize };
