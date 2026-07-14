const Message = require("../models/Message");

const getMessages = async (req, res) => {
  try {
    const { type = "general", with: withUser, page = 1, limit = 50 } = req.query;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 50));

    let filter = { organizationId: req.organizationId };

    if (type === "direct" && withUser) {
      filter = {
        ...filter,
        receiver: { $ne: null },
        $or: [
          { sender: req.userId, receiver: withUser },
          { sender: withUser, receiver: req.userId },
        ],
      };
    } else {
      filter.receiver = null;
    }

    const messages = await Message.find(filter)
      .populate("sender", "name email")
      .populate("receiver", "name email")
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    const total = await Message.countDocuments(filter);

    return res.status(200).json({
      messages: messages.reverse(),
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

module.exports = { getMessages };
