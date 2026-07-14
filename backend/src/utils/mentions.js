const User = require("../models/User");

const MENTION_REGEX = /@(\w[\w\s.-]+?\w)\s*|@(\w{1,30})\b/g;

const parseMentions = (text) => {
  const names = [];
  const seen = new Set();
  let match;

  while ((match = MENTION_REGEX.exec(text)) !== null) {
    const name = (match[1] || match[2]).trim().toLowerCase();
    if (name && !seen.has(name)) {
      seen.add(name);
      names.push(name);
    }
  }

  return names;
};

const resolveMentions = async (mentionedNames, organizationId, excludeUserId) => {
  if (!mentionedNames.length) return [];

  const users = await User.find({
    organizationId,
    _id: { $ne: excludeUserId },
    isActive: true,
  }).select("_id name email");

  const nameMap = new Map();
  for (const user of users) {
    nameMap.set(user.name.toLowerCase(), user);
  }

  const resolved = [];
  for (const name of mentionedNames) {
    const user = nameMap.get(name);
    if (user) {
      resolved.push(user);
    }
  }

  return resolved;
};

module.exports = { parseMentions, resolveMentions };
