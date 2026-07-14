const Article = require("../models/Article");
const logActivity = require("../utils/activityLogger");
const { transformUser } = require("../utils/userTransform");

const createArticle = async (req, res) => {
  try {
    const { title, content, category, categories, tags } = req.body;

    if (!title || !content) {
      return res
        .status(400)
        .json({ message: "Title and content are required" });
    }

    const article = await Article.create({
      title,
      content,
      categories: categories || (category ? [category] : []),
      category: category || (categories ? categories[0] : "General"),
      tags: tags || [],
      createdBy: req.userId,
      organizationId: req.organizationId,
    });

    // LOG ACTIVITY
    await logActivity({
      action: "CREATE",
      resourceType: "ARTICLE",
      resourceId: article._id,
      userId: req.userId,
      organizationId: req.organizationId,
      details: {
        title: article.title,
      },
    });

    await article.populate("createdBy", "name email isActive");

    return res.status(201).json({
      message: "Article created successfully",
      article: {
        ...article.toObject(),
        createdBy: transformUser(article.createdBy),
      },
    });
  } catch (error) {
    console.error("Create Article Error:", error);
    return res.status(400).json({ message: error.message });
  }
};

const getArticles = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    let query = { organizationId: req.organizationId };

    if (search) {
      query.$text = { $search: search };
    }

    const articles = await Article.find(query)
      .populate("createdBy", "name email isActive")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Article.countDocuments(query);

    return res.status(200).json({
      message: "Articles retrieved successfully",
      articles: articles.map((article) => ({
        ...article.toObject(),
        createdBy: transformUser(article.createdBy),
      })),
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

const getArticleById = async (req, res) => {
  try {
    const { id } = req.params;

    const article = await Article.findById(id)
      .populate("createdBy", "name email isActive")
      .populate("organizationId", "name");

    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }

    if (
      article.organizationId._id.toString() !== req.organizationId.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    article.views = (article.views || 0) + 1;
    await article.save();

    return res.status(200).json({
      message: "Article retrieved successfully",
      article: {
        ...article.toObject(),
        createdBy: transformUser(article.createdBy),
      },
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const updateArticle = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, category, categories, tags } = req.body;

    const article = await Article.findById(id);

    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }

    if (article.organizationId.toString() !== req.organizationId.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (
      article.createdBy.toString() !== req.userId.toString() &&
      !["ADMIN", "TEAM_LEAD"].includes(req.userRole)
    ) {
      return res
        .status(403)
        .json({ message: "You do not have permission to update this article" });
    }

    if (title) article.title = title;
    if (content) article.content = content;
    if (category) article.category = category;
    if (categories) article.categories = categories;
    if (tags) article.tags = tags;

    await article.save();

    // LOG ACTIVITY
    await logActivity({
      action: "UPDATE",
      resourceType: "ARTICLE",
      resourceId: article._id,
      userId: req.userId,
      organizationId: req.organizationId,
      details: {
        title: article.title,
      },
    });

    await article.populate("createdBy", "name email");

    return res.status(200).json({
      message: "Article updated successfully",
      article,
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const deleteArticle = async (req, res) => {
  try {
    const { id } = req.params;

    const article = await Article.findById(id);

    if (!article) {
      return res.status(404).json({ message: "Article not found" });
    }

    if (article.organizationId.toString() !== req.organizationId.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (!["ADMIN", "TEAM_LEAD"].includes(req.userRole)) {
      return res
        .status(403)
        .json({ message: "You do not have permission to delete this article" });
    }

    const articleTitle = article.title; // Save title before deletion

    await Article.findByIdAndDelete(id);

    // LOG ACTIVITY
    await logActivity({
      action: "DELETE",
      resourceType: "ARTICLE",
      resourceId: null,
      userId: req.userId,
      organizationId: req.organizationId,
      details: {
        title: articleTitle,
      },
    });

    return res.status(200).json({ message: "Article deleted successfully" });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

module.exports = {
  createArticle,
  getArticles,
  getArticleById,
  updateArticle,
  deleteArticle,
};
