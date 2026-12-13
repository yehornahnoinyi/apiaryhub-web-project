const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const router = express.Router();
const USERS_FILE = path.join(__dirname, "..", "data", "users.json");

function hashPassword(password, salt) {
  return crypto.pbkdf2Sync(password, salt, 1000, 32, "sha256").toString("hex");
}

function readUsers() {
  const users = JSON.parse(fs.readFileSync(USERS_FILE, "utf-8"));
  let updated = false;
  users.forEach((u) => {
    if (u.email === "beekeeper@apiaryhub.ua" && u.passwordHash === "init") { u.passwordHash = hashPassword("honey2026", u.salt); updated = true; }
    if (u.email === "admin@apiaryhub.ua" && u.passwordHash === "init") { u.passwordHash = hashPassword("admin2026", u.salt); updated = true; }
  });
  if (updated) fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
  return users;
}

router.post("/register", (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 5) return res.status(400).json({ error: "Вкажіть ім'я, email та пароль (від 5 символів)." });
  const users = readUsers();
  const normalizedEmail = email.trim().toLowerCase();
  if (users.some((u) => u.email === normalizedEmail)) return res.status(409).json({ error: "Email вже зареєстрований." });
  const salt = crypto.randomBytes(8).toString("hex");
  const newUser = { id: users.length + 1, name: name.trim(), email: normalizedEmail, role: "beekeeper", salt, passwordHash: hashPassword(password, salt) };
  users.push(newUser);
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
  res.cookie("apiary_user", JSON.stringify({ name: newUser.name, email: newUser.email, role: newUser.role }), { maxAge: 86400000 });
  res.status(201).json({ message: "Реєстрація успішна! Пароль захешовано (PBKDF2-SHA256).", user: { name: newUser.name, email: newUser.email, role: newUser.role } });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body;
  const users = readUsers();
  const user = users.find((u) => u.email === (email || "").trim().toLowerCase());
  if (!user || hashPassword(password || "", user.salt) !== user.passwordHash) return res.status(401).json({ error: "Невірний логін або пароль." });
  res.cookie("apiary_user", JSON.stringify({ name: user.name, email: user.email, role: user.role }), { maxAge: 86400000 });
  res.json({ message: "Авторизація успішна!", user: { name: user.name, email: user.email, role: user.role } });
});

router.post("/logout", (req, res) => { res.clearCookie("apiary_user"); res.json({ message: "Вихід виконано." }); });

router.get("/context", (req, res) => {
  const hour = new Date().getHours();
  const isNightTime = hour >= 20 || hour < 6;
  const activeTheme = req.cookies.apiary_theme || (isNightTime ? "dark" : "light");
  let user = null;
  if (req.cookies.apiary_user) { try { user = JSON.parse(req.cookies.apiary_user); } catch (_) {} }
  res.json({ serverTime: new Date().toLocaleTimeString("uk-UA"), isNightTime, activeTheme, user });
});

router.post("/theme", (req, res) => {
  const safeTheme = req.body.theme === "dark" ? "dark" : "light";
  res.cookie("apiary_theme", safeTheme, { maxAge: 604800000 });
  res.json({ activeTheme: safeTheme });
});

module.exports = router;