const express = require("express");
const bcrypt = require("bcrypt");
const db = require("../db");
const { auth, onlyCEO } = require("../middleware/auth");
const router = express.Router();

router.post("/create", auth, async (req, res) => {
  const { name, email, phone, role, department, password } = req.body;
  // Only CEO and HR can create users; HR can only create Employees
  if (req.user.role === "HR" && role !== "Employee") {
    return res.status(403).json({ message: "HR can only create Employee accounts" });
  }
  if (req.user.role !== "CEO" && req.user.role !== "HR") {
    return res.status(403).json({ message: "Access denied" });
  }
  const hash = await bcrypt.hash(password, 10);
  db.query(
    "INSERT INTO users (name,email,phone,role,department,password,temp_password) VALUES (?,?,?,?,?,?,?)",
    [name, email, phone, role, department, hash, password],
    (err, result) => {
      if (err) {
        // If temp_password column doesn't exist, try without it
        if (err.code === 'ER_BAD_FIELD_ERROR') {
          db.query(
            "INSERT INTO users (name,email,phone,role,department,password) VALUES (?,?,?,?,?,?)",
            [name, email, phone, role, department, hash],
            (err2) => {
              if (err2) return res.status(400).json({ message: "User exists" });
              res.json({ success: true });
            }
          );
        } else {
          return res.status(400).json({ message: "User exists" });
        }
      } else {
        res.json({ success: true });
      }
    }
  );
});

router.get("/", auth, (req, res) => {
  const { role, search } = req.query;
  let sql = "SELECT id,name,email,role,department,status,temp_password as password FROM users WHERE 1=1";
  let params = [];
  if (role) { sql += " AND role=?"; params.push(role); }
  if (search) { sql += " AND name LIKE ?"; params.push(`%${search}%`); }
  db.query(sql, params, (err, result) => {
    if (err) {
      // If temp_password column doesn't exist, query without it
      let sql2 = "SELECT id,name,email,role,department,status FROM users WHERE 1=1";
      if (role) { sql2 += " AND role=?"; }
      if (search) { sql2 += " AND name LIKE ?"; }
      db.query(sql2, params, (_, result) => res.json(result));
    } else {
      res.json(result);
    }
  });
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
