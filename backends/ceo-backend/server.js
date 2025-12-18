require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("./db");
const userRoutes = require("./routes/users");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/users", userRoutes);

// Login endpoint - unified for all roles
app.post('/login', (req, res) => {
  const { role, ceoName, password } = req.body;

  if (!role || !ceoName || !password) {
    return res.status(400).json({ success: false, message: "Missing credentials" });
  }

  // Query database for user
  db.query(
    "SELECT id, name, email, password, role FROM users WHERE name=? AND LOWER(role)=LOWER(?)",
    [ceoName, role],
    async (err, results) => {
      if (err) {
        return res.status(500).json({ success: false, message: "Database error" });
      }

      if (results.length === 0) {
        return res.status(401).json({ success: false, message: "Invalid credentials" });
      }

      const user = results[0];
      
      // Compare password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      
      if (!isPasswordValid) {
        return res.status(401).json({ success: false, message: "Invalid credentials" });
      }

      // Generate JWT token
      const token = jwt.sign(
        { id: user.id, name: user.name, role: user.role },
        process.env.JWT_SECRET || "secret-key",
        { expiresIn: "24h" }
      );

      res.json({
        success: true,
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    }
  );
});

// Employee Routes - Attendance
app.post('/attendance', (req, res) => res.json({ success: true }));

// Employee Routes - Leave
app.post('/leave', (req, res) => res.json({ success: true }));

// Employee Routes - Salary
app.get('/salary', (req, res) => res.json(['Basic: 30000', 'HRA: 10000', 'Bonus: 5000']));

// Employee Routes - Notifications
app.get('/notifications', (req, res) => res.json(['Payslip generated', 'Leave approved']));

// Employee Routes - Payslip
app.get('/payslip', (req, res) => res.send('PDF generation here'));

app.listen(process.env.PORT, () =>
  console.log("Server running on " + process.env.PORT)
);
