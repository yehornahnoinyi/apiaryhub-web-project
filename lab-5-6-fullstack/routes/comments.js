const express = require("express");
const fs = require("fs");
const path = require("path");
const router = express.Router();
const COMMENTS_FILE = path.join(__dirname, "..", "data", "comments.json");

router.get("/", (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.max(1, parseInt(req.query.limit, 10) || 3);
  const all = JSON.parse(fs.readFileSync(COMMENTS_FILE, "utf-8"));
  const slice = all.slice((page - 1) * limit, page * limit);
  if (req.query.format === "html") {
    return res.type("text/html").send(slice.map((c) => `<div class="comment-card"><strong>${c.author}</strong> (${c.hiveType})<p>${c.text}</p></div>`).join(""));
  }
  res.json({ page, limit, total: all.length, hasMore: page * limit < all.length, items: slice });
});

router.post("/", (req, res) => {
  const { author, hiveType, text } = req.body;
  if (!author || !text) return res.status(400).json({ error: "Вкажіть ім'я та текст." });
  const all = JSON.parse(fs.readFileSync(COMMENTS_FILE, "utf-8"));
  const item = { id: Date.now(), author: author.trim(), hiveType: (hiveType || "Дадан-Блатт").trim(), text: text.trim(), createdAt: new Date().toLocaleString("uk-UA") };
  all.unshift(item);
  fs.writeFileSync(COMMENTS_FILE, JSON.stringify(all, null, 2), "utf-8");
  res.status(201).json({ message: "Коментар збережено у файловій системі.", comment: item });
});

module.exports = router;