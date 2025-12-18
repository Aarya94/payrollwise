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

  // Get all users
  connection.query("SELECT id, name FROM users", (err, users) => {
    if (err) {
      console.error("Error fetching users:", err);
      process.exit(1);
    }

    console.log(`Found ${users.length} users`);

    // Insert sample attendance data for the last 30 days
    const attendancePromises = [];
    const currentDate = new Date();

    users.forEach(user => {
      // Generate attendance for the last 22 working days (excluding weekends)
      let attendanceCount = 0;
      for (let i = 1; i <= 30 && attendanceCount < 22; i++) {
        const date = new Date(currentDate);
        date.setDate(date.getDate() - i);

        // Skip weekends (Saturday = 6, Sunday = 0)
        if (date.getDay() === 0 || date.getDay() === 6) continue;

        attendanceCount++;

        // Randomly mark as present (90% chance) or absent
        const isPresent = Math.random() > 0.1;
        const checkin = isPresent ? '09:00:00' : null;
        const checkout = isPresent ? '17:00:00' : null;
        const status = isPresent ? 'Present' : 'Absent';

        const attendanceSql = `INSERT INTO attendance (user_id, date, checkin, checkout, status) VALUES (?, ?, ?, ?, ?)`;

        attendancePromises.push(new Promise((resolve) => {
          connection.query(attendanceSql, [user.id, date.toISOString().split('T')[0], checkin, checkout, status], (err) => {
            if (err) {
              console.error(`Error inserting attendance for ${user.name}:`, err);
            }
            resolve();
          });
        }));
      }
    });

    // Insert sample leave requests
    const leavePromises = [];
    users.forEach(user => {
      // Create 1-2 leave requests per user
      const leaveCount = Math.floor(Math.random() * 2) + 1;

      for (let i = 0; i < leaveCount; i++) {
        const leaveTypes = ['Sick Leave', 'Casual Leave', 'Annual Leave', 'Personal Leave'];
        const leaveType = leaveTypes[Math.floor(Math.random() * leaveTypes.length)];
        const startDate = new Date(currentDate);
        startDate.setDate(startDate.getDate() - Math.floor(Math.random() * 60) + 30); // Random date in last 60 days
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + Math.floor(Math.random() * 3) + 1); // 1-3 days leave

        const reasons = ['Medical appointment', 'Family emergency', 'Vacation', 'Personal work', 'Rest'];
        const reason = reasons[Math.floor(Math.random() * reasons.length)];
        const statuses = ['Approved', 'Pending', 'Rejected'];
        const status = statuses[Math.floor(Math.random() * statuses.length)];

        const leaveSql = `INSERT INTO leave_requests (user_id, type, start_date, end_date, reason, status) VALUES (?, ?, ?, ?, ?, ?)`;

        leavePromises.push(new Promise((resolve) => {
          connection.query(leaveSql, [user.id, leaveType, startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0], reason, status], (err) => {
            if (err) {
              console.error(`Error inserting leave for ${user.name}:`, err);
            }
            resolve();
          });
        }));
      }
    });

    // Wait for all insertions to complete
    Promise.all([...attendancePromises, ...leavePromises]).then(() => {
      console.log("Sample data insertion completed!");
      connection.end();
    });
  });
});