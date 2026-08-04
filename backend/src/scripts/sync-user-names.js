require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI not set. Create backend/.env first.");
  process.exit(1);
}

// One-time backfill: copy each Better Auth user's display name onto the
// matching Mongoose `users` document. Run after adding the databaseHooks
// sync in backend/src/auth/index.js to repair records that went stale
// before the hook existed.
async function main() {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  const db = mongoose.connection.getClient().db();

  const baUsers = await db.collection("user").find({}).toArray();
  const mongoUsers = await User.find({});

  const byId = new Map();
  const byEmail = new Map();
  for (const u of mongoUsers) {
    if (u.betterAuthId) byId.set(u.betterAuthId, u);
    if (u.email) byEmail.set(u.email.toLowerCase(), u);
  }

  let matched = 0;
  let updated = 0;

  for (const ba of baUsers) {
    const baId = ba._id ? String(ba._id) : null;
    const baName = typeof ba.name === "string" ? ba.name : "";
    const baEmail = typeof ba.email === "string" ? ba.email.toLowerCase() : "";
    if (!baId || !baName.trim()) continue;

    const mongoUser = byId.get(baId) ?? (baEmail ? byEmail.get(baEmail) : null);
    if (!mongoUser) continue;

    matched++;
    if (mongoUser.name !== baName) {
      mongoUser.name = baName;
      await mongoUser.save();
      updated++;
      console.log(`✓ ${baEmail || baId}: "${mongoUser.name}" -> "${baName}"`);
    }
  }

  console.log(
    `Done. Matched ${matched} of ${baUsers.length} Better Auth users; updated ${updated} names.`,
  );
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("❌ Backfill failed:", err.message);
  process.exit(1);
});
