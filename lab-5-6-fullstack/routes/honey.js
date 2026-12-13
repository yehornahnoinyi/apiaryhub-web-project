const express = require("express");
const fs = require("fs");
const path = require("path");
const router = express.Router();
const HONEY_FILE = path.join(__dirname, "..", "data", "honey.json");

router.get("/", (req, res) => res.json(JSON.parse(fs.readFileSync(HONEY_FILE, "utf-8"))));

router.post("/", (req, res) => {
  const { name, plant, period, diastase, price } = req.body;
  if (!name || !plant || !price) return res.status(400).json({ error: "Заповніть обов'язкові поля." });
  const list = JSON.parse(fs.readFileSync(HONEY_FILE, "utf-8"));
  const item = { id: Date.now(), name: name.trim(), plant: plant.trim(), period: period || "Літо", diastase: Number(diastase) || 15, price: Number(price) };
  list.push(item);
  fs.writeFileSync(HONEY_FILE, JSON.stringify(list, null, 2), "utf-8");
  res.status(201).json(item);
});

router.delete("/:id", (req, res) => {
  const list = JSON.parse(fs.readFileSync(HONEY_FILE, "utf-8")).filter((i) => i.id !== Number(req.params.id));
  fs.writeFileSync(HONEY_FILE, JSON.stringify(list, null, 2), "utf-8");
  res.json({ deleted: true });
});

module.exports = router;