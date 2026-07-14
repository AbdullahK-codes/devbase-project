const Message = require("../src/models/Message");
const User = require("../src/models/User");
const { getAuth } = require("../src/auth");

const MAX_MESSAGE_LENGTH = 5000;
const RATE_LIMIT_WINDOW = 10000;
const RATE_LIMIT_MAX = 10;

function sanitize(input) {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

const rateLimitMap = new Map();

function checkRateLimit(socketId) {
  const now = Date.now();
  const entry = rateLimitMap.get(socketId);
  if (!entry || now - entry.windowStart > RATE_LIMIT_WINDOW) {
    rateLimitMap.set(socketId, { windowStart: now, count: 1 });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }
  entry.count += 1;
  return true;
}

// Clean up stale rate limit entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitMap) {
    if (now - entry.windowStart > RATE_LIMIT_WINDOW * 2) {
      rateLimitMap.delete(key);
    }
  }
}, 60000);

const setupSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const auth = getAuth();
      const cookieHeader = socket.handshake.headers?.cookie || "";

      const session = await auth.api.getSession({
        headers: {
          cookie: cookieHeader,
        },
      });

      if (!session) {
        return next(new Error("Authentication required"));
      }

      const dbUser = await User.findOne({ betterAuthId: session.user.id });
      if (!dbUser) {
        return next(new Error("User not found"));
      }

      socket.betterAuthId = session.user.id;
      socket.mongooseUserId = dbUser._id;
      socket.organizationId = dbUser.organizationId || null;
      socket.userRole = dbUser.role || "DEVELOPER";
      next();
    } catch (error) {
      console.error("Socket auth error:", error);
      next(new Error(error.message || "Invalid session"));
    }
  });

  io.on("connection", (socket) => {
    const orgRoom = `org:${socket.organizationId}`;
    const userRoom = `user:${socket.mongooseUserId.toString()}`;
    socket.join(orgRoom);
    socket.join(userRoom);

    socket.on("message:send", async (data) => {
      try {
        const { content, receiverId } = data;
        if (!content || !content.trim()) return;

        if (!checkRateLimit(socket.id)) {
          return socket.emit("error", { message: "Too many messages. Please slow down." });
        }

        const trimmed = content.trim();
        if (trimmed.length > MAX_MESSAGE_LENGTH) {
          return socket.emit("error", { message: `Message exceeds ${MAX_MESSAGE_LENGTH} character limit.` });
        }

        const safeContent = sanitize(trimmed);

        if (!socket.mongooseUserId || !socket.organizationId) {
          return socket.emit("error", { message: "User session not fully loaded" });
        }

        const message = await Message.create({
          sender: socket.mongooseUserId,
          content: safeContent,
          organizationId: socket.organizationId,
          ...(receiverId && { receiver: receiverId }),
        });

        const populated = await message.populate([
          { path: "sender", select: "name email" },
          { path: "receiver", select: "name email" },
        ]);

        const payload = {
          _id: populated._id,
          content: populated.content,
          sender: populated.sender,
          receiver: populated.receiver || null,
          createdAt: populated.createdAt,
        };

        if (receiverId) {
          io.to(`user:${socket.mongooseUserId.toString()}`).emit("message:new", payload);
          io.to(`user:${receiverId}`).emit("message:new", payload);
        } else {
          io.to(orgRoom).emit("message:new", payload);
        }
      } catch (error) {
        console.error("message:send error:", error);
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    socket.on("disconnect", () => {
      rateLimitMap.delete(socket.id);
      socket.leave(orgRoom);
      socket.leave(userRoom);
    });
  });
};

const emitToOrg = (io, organizationId, event, data) => {
  io.to(`org:${organizationId}`).emit(event, data);
};

const emitToUser = (io, userId, event, data) => {
  io.to(`user:${userId}`).emit(event, data);
};

module.exports = { setupSocket, emitToOrg, emitToUser };
