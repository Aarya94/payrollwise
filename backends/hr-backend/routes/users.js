const express = require("express");
const bcrypt = require("bcrypt");
const db = require("../db");
const { auth, onlyCEO } = require("../middleware/auth");
const router = express.Router();

router.post("/create", auth, onlyCEO, async (req, res) => {
  const { name, email, phone, role, department, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  db.query(
    "INSERT INTO users (name,email,phone,role,department,password) VALUES (?,?,?,?,?,?)",
    [name, email, phone, role, department, hash],
    err => {
      if (err) return res.status(400).json({ message: "User exists" });
      res.json({ success: true });
    }
  );
});

router.get("/", auth, (req, res) => {
  const { role, search } = req.query;
  let sql = "SELECT id,name,role,department,status FROM users WHERE 1=1";
  let params = [];
  if (role) { sql += " AND role=?"; params.push(role); }
  if (search) { sql += " AND name LIKE ?"; params.push(`%${search}%`); }
  db.query(sql, params, (_, result) => res.json(result));
});

router.put("/:id", auth, onlyCEO, (req, res) => {
  const { name, department } = req.body;
  db.query(
    "UPDATE users SET name=?, department=? WHERE id=?",
    [name, department, req.params.id],
    () => res.json({ success: true })
  );
});

router.patch("/:id/status", auth, onlyCEO, (req, res) => {
  const { status } = req.body;
  db.query(
    "UPDATE users SET status=? WHERE id=?",
    [status, req.params.id],
    () => res.json({ success: true })
  );
});

module.exports = router;
