const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const { getHandler } = require("./auth");

// Import routes
const authRoutes = require("./routes/authRoutes");
const articleRoutes = require("./routes/articleRoutes");
const incidentRoutes = require("./routes/incidentRoutes");
const organizationRoutes = require("./routes/organizationRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const activityRoutes = require("./routes/activityRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const messageRoutes = require("./routes/messageRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();

// Security headers
app.use(helmet());

// Global rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later." },
});
app.use("/api", limiter);

// Stricter rate limit for auth endpoints. Budgeted to absorb the dashboard's
// /auth/me polling (UserContext polls every 60s) plus bursty auth operations.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many auth attempts, please try again later." },
});
app.use("/api/auth", authLimiter);

// CORS Configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ limit: "1mb", extended: true }));
app.use(cookieParser());

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({ message: "Server is running" });
});

// Root redirect — Better Auth verification redirects to / with callbackURL=/
app.get("/", (req, res) => {
  res.redirect(process.env.FRONTEND_URL || "http://localhost:3000");
});

// Routes — Better Auth handler catches everything under /api/auth
// Our custom authRoutes (only /me) must come first so it takes priority
app.use("/api/auth", authRoutes);
app.use("/api/auth", (req, res) => {
  const handler = getHandler();
  handler(req, res);
});
app.use("/api/articles", articleRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/organization", organizationRoutes);
app.use("/api/dashboard-stats", dashboardRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/ai", aiRoutes);

// Catch-all for frontend routes — BA's email verification redirects to the
// callbackURL which can be a frontend path (e.g. /register?setup=true).
// If the callbackURL is relative, the browser resolves it against the backend
// origin, so we redirect to the actual frontend.  The frontend should always
// pass absolute callbackURLs, but this catches edge cases / older flows.
// Only redirects valid path segments (no protocol-relative or external URLs).
app.use((req, res, next) => {
  if (req.path.startsWith("/api/") || req.path === "/" || req.path === "/health") return next();
  if (req.path.includes("@") || req.path.includes("//") || req.path.startsWith("\\")) {
    return res.status(400).json({ message: "Invalid redirect" });
  }
  const frontendURL = process.env.FRONTEND_URL || "http://localhost:3000";
  const qs = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
  res.redirect(302, `${frontendURL}${req.path}${qs}`);
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Error:", err);
  const message = process.env.NODE_ENV === "production"
    ? "Internal server error"
    : err.message || "Internal server error";
  res.status(err.status || 500).json({ message });
});

module.exports = app;
