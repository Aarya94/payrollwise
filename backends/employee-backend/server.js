const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./db');
const { auth } = require('./middleware/auth');
const app = express();
app.use(cors({
  origin: ['http://localhost:8080', 'http://127.0.0.1:8080'],
  credentials: true
}));
app.use(express.json());

app.post('/attendance', auth, (req, res) => {
  const { date, checkin, checkout } = req.body;
  const status = checkin ? 'Present' : 'Absent';
  db.query(
    "INSERT INTO attendance (user_id, date, checkin, checkout, status) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE checkin=?, checkout=?, status=?",
    [req.user.id, date, checkin, checkout, status, checkin, checkout, status],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

app.get('/attendance', auth, (req, res) => {
  db.query(
    "SELECT date, checkin, checkout, status FROM attendance WHERE user_id = ? ORDER BY date DESC",
    [req.user.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

app.post('/leave', auth, (req, res) => {
  const { type, start_date, end_date, reason } = req.body;
  db.query(
    "INSERT INTO leave_requests (user_id, type, start_date, end_date, reason) VALUES (?, ?, ?, ?, ?)",
    [req.user.id, type, start_date, end_date, reason],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

app.get('/leave', auth, (req, res) => {
  db.query(
    "SELECT type, start_date, end_date, reason, status FROM leave_requests WHERE user_id = ? ORDER BY created_at DESC",
    [req.user.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

app.get('/salary', auth, (req, res) => {
  db.query(
    "SELECT base_salary, allowances, bonus, deductions, taxes, net_salary FROM payroll WHERE user_id = ? ORDER BY month DESC, year DESC LIMIT 1",
    [req.user.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results[0] || {});
    }
  );
});

app.get('/payroll-history', auth, (req, res) => {
  db.query(
    "SELECT month, year, base_salary, allowances, bonus, deductions, taxes, net_salary, created_at FROM payroll WHERE user_id = ? ORDER BY year DESC, month DESC LIMIT 12",
    [req.user.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(results);
    }
  );
});

app.get('/salary-breakdown', auth, (req, res) => {
  db.query(
    "SELECT base_salary, allowances, bonus, deductions, taxes, net_salary FROM payroll WHERE user_id = ? ORDER BY month DESC, year DESC LIMIT 1",
    [req.user.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      const data = results[0] || {};
      
      // Calculate detailed breakdown
      const breakdown = {
        baseSalary: data.base_salary || 0,
        allowances: data.allowances || 0,
        bonus: data.bonus || 0,
        deductions: data.deductions || 0,
        taxes: data.taxes || 0,
        netSalary: data.net_salary || 0,
        grossSalary: (data.base_salary || 0) + (data.allowances || 0) + (data.bonus || 0) - (data.deductions || 0)
      };
      
      res.json(breakdown);
    }
  );
});

app.get('/notifications', auth, (req, res) => {
  // Mock notifications for now
  res.json(['Payslip generated', 'Leave approved', 'Attendance marked']);
});

app.get('/payslip', auth, (req, res) => {
  res.send('PDF generation would go here');
});

app.get('/user', auth, (req, res) => {
  db.query(
    "SELECT id, name, email, phone, role, department FROM users WHERE id = ?",
    [req.user.id],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.length === 0) return res.status(404).json({ error: 'User not found' });
      res.json(results[0]);
    }
  );
});

const PORT = process.env.PORT || 5003;
app.listen(PORT, () => console.log('Employee server running on port ' + PORT));
