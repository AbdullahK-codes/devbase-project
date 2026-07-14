const express = require("express");
const { requireAuth } = require("../auth/middleware");
const {
  createArticle,
  getArticles,
  getArticleById,
  updateArticle,
  deleteArticle,
} = require("../controllers/articleController");

const router = express.Router();

router.use(requireAuth);

router.post("/", createArticle);
router.get("/", getArticles);
router.get("/:id", getArticleById);
router.patch("/:id", updateArticle);
router.delete("/:id", deleteArticle);

module.exports = router;
