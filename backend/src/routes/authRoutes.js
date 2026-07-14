const express = require("express");
const { requireAuth } = require("../auth/middleware");
const { getAuth } = require("../auth");
const { getMe, migrateUser, forgotPassword, deleteAccount } = require("../controllers/authController");

const router = express.Router();

router.get("/me", requireAuth, getMe);
router.post("/migrate", requireAuth, migrateUser);
router.post("/forgot-password", forgotPassword);
router.post("/delete-user", requireAuth, deleteAccount);

router.post("/logout", async (req, res) => {
  try {
    const auth = getAuth();
    await auth.api.revokeSession({ headers: req.headers });
  } catch {
    // Session may already be invalid; still clear cookies
  }

  const cookieOptions = {
    path: "/",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  };
  const cookies = [
    "better-auth.session_token",
    "better-auth.session_data",
    "better-auth.account_data",
    "better-auth.dont_remember",
    "__Secure-better-auth.session_token",
    "__Secure-better-auth.session_data",
    "__Secure-better-auth.account_data",
    "__Secure-better-auth.dont_remember",
  ];
  cookies.forEach((name) => res.clearCookie(name, cookieOptions));
  res.json({ message: "Logged out" });
});

module.exports = router;
