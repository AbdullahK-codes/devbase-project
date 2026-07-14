require("dotenv").config();
const http = require("http");
const mongoose = require("mongoose");
const { Server } = require("socket.io");
const app = require("./app");
const connectDB = require("./config/database");
const { initAuth } = require("./auth");
const { setupSocket } = require("../socket");

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  await initAuth();

  // Warm up MongoDB connection to prevent cold start on first real query
  try {
    await mongoose.connection.db.command({ ping: 1 });
    console.log("⚡ MongoDB connection warmed up");
  } catch {
    // non-critical
  }

  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:3000",
      credentials: true,
      methods: ["GET", "POST"],
    },
  });

  setupSocket(io);

  app.set("io", io);

  server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
};

start();
