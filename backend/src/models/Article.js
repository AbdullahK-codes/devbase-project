const mongoose = require("mongoose");

const articleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    content: {
      type: String,
      required: [true, "Content is required"],
    },
    // Kept for backward compatibility with older data/queries
    category: {
      type: String,
      trim: true,
    },
    // ADDED: The plural array for the frontend UI chips!
    categories: [
      {
        type: String,
        trim: true,
      },
    ],
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },
    views: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

// Text index for search across title, content, tags, and BOTH category fields
articleSchema.index({
  title: "text",
  content: "text",
  tags: "text",
  category: "text",
  categories: "text", // Added this to the search index so users can search by categories!
});

module.exports = mongoose.model("Article", articleSchema);
