require("dotenv").config();
const mysql = require("mysql2");

const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME
});

connection.connect((err) => {
  if (err) {
    console.error("Connection error:", err);
    process.exit(1);
  }
  console.log("Connected to MySQL");

  // Get current month/year
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  // Get all users
  connection.query("SELECT id, name, role FROM users", (err, users) => {
    if (err) {
      console.error("Error fetching users:", err);
      process.exit(1);
    }

    console.log(`Found ${users.length} users`);

    // Insert payroll data for each user
    let completed = 0;
    const totalUsers = users.length;

    users.forEach(user => {
      // Calculate salary based on role
      let baseSalary;
      switch(user.role) {
        case 'CEO':
          baseSalary = 5000;
          break;
        case 'HR':
          baseSalary = 4500;
          break;
        default:
          baseSalary = 3500;
      }

      // Insert payroll for current month (December 2024)
      const allowances = Math.round(baseSalary * 0.15);
      const bonus = Math.round(baseSalary * 0.05);
      const deductions = Math.round(baseSalary * 0.08);
      const taxes = Math.round((baseSalary + allowances + bonus - deductions) * 0.12);
      const netSalary = baseSalary + allowances + bonus - deductions - taxes;

      const payrollSql = `INSERT INTO payroll (user_id, month, year, base_salary, allowances, bonus, deductions, taxes, net_salary) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

      connection.query(payrollSql, [user.id, 12, 2024, baseSalary, allowances, bonus, deductions, taxes, netSalary], (err) => {
        if (err) {
          console.error(`Error inserting payroll for ${user.name}:`, err);
        } else {
          console.log(`✓ Payroll data inserted for ${user.name}`);
        }

        completed++;
        if (completed === totalUsers) {
          console.log("All payroll data inserted successfully!");
          connection.end();
        }
      });
    });
  });
});