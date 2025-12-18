require("dotenv").config();
const mysql = require("mysql2");

// Connect to MySQL without specifying a database
const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS
});

connection.connect((err) => {
  if (err) {
    console.error("Connection error:", err);
    process.exit(1);
  }
  console.log("Connected to MySQL");

  // Create database if it doesn't exist
  connection.query(
    `CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`,
    (err) => {
      if (err) {
        console.error("Error creating database:", err);
        process.exit(1);
      }
      console.log("Database ready");

      // Switch to the database
      connection.query(`USE ${process.env.DB_NAME}`, (err) => {
        if (err) {
          console.error("Error selecting database:", err);
          process.exit(1);
        }
        console.log("Using database:", process.env.DB_NAME);

        // Drop existing tables in correct order (child tables first)
        connection.query("DROP TABLE IF EXISTS leave_requests", (err) => {
          if (err) {
            console.error("Error dropping leave_requests table:", err);
            process.exit(1);
          }
          connection.query("DROP TABLE IF EXISTS payroll", (err) => {
            if (err) {
              console.error("Error dropping payroll table:", err);
              process.exit(1);
            }
            connection.query("DROP TABLE IF EXISTS attendance", (err) => {
              if (err) {
                console.error("Error dropping attendance table:", err);
                process.exit(1);
              }
              connection.query("DROP TABLE IF EXISTS users", (err) => {
                if (err) {
                  console.error("Error dropping users table:", err);
                  process.exit(1);
                }

                // Create users table fresh
                const createUsersTable = `
                  CREATE TABLE users (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    name VARCHAR(255) NOT NULL,
                    email VARCHAR(255) UNIQUE,
                    phone VARCHAR(20),
                    role VARCHAR(50) NOT NULL,
                    department VARCHAR(100),
                    password VARCHAR(255) NOT NULL,
                    temp_password VARCHAR(255),
                    status VARCHAR(50) DEFAULT 'Active',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                  )
                `;

                connection.query(createUsersTable, (err) => {
                  if (err) {
                    console.error("Error creating users table:", err);
                    process.exit(1);
                  }
                  console.log("Users table created");

            // Create bcrypt hash for CEO and HR passwords
            const bcrypt = require("bcrypt");
            
            // Hash CEO password
            bcrypt.hash("password123", 10, (err, ceoHashedPassword) => {
              if (err) {
                console.error("Error hashing CEO password:", err);
                process.exit(1);
              }

              // Insert default CEO user with plaintext password
              const insertCeo = `INSERT INTO users (name, email, phone, role, department, password, temp_password, status) 
                                VALUES ('Aaryan', 'ceo@payrollwise.com', '9876543210', 'CEO', 'Management', ?, ?, 'Active')`;
              
              connection.query(insertCeo, [ceoHashedPassword, 'password123'], (err) => {
                if (err) {
                  console.error("Error inserting CEO:", err);
                  process.exit(1);
                }
                console.log("✓ CEO created - Name: Aaryan, Password: password123");

                // Hash HR password
                bcrypt.hash("hr@123456", 10, (err, hrHashedPassword) => {
                  if (err) {
                    console.error("Error hashing HR password:", err);
                    process.exit(1);
                  }

                  // Insert default HR user with plaintext password
                  const insertHr = `INSERT INTO users (name, email, phone, role, department, password, temp_password, status) 
                                    VALUES ('HR Admin', 'hr@payrollwise.com', '9876543211', 'HR', 'Human Resources', ?, ?, 'Active')`;
                  
                  connection.query(insertHr, [hrHashedPassword, 'hr@123456'], (err) => {
                    if (err) {
                      console.error("Error inserting HR:", err);
                      process.exit(1);
                    }
                    console.log("✓ HR created - Name: HR Admin, Password: hr@123456");
                    
                    // Create additional tables: attendance, payroll, leave_requests
                    const createAttendance = `
                      CREATE TABLE IF NOT EXISTS attendance (
                        id INT AUTO_INCREMENT PRIMARY KEY,
                        user_id INT NOT NULL,
                        date DATE NOT NULL,
                        checkin TIME,
                        checkout TIME,
                        status VARCHAR(50),
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                      )`;

                    const createPayroll = `
                      CREATE TABLE IF NOT EXISTS payroll (
                        id INT AUTO_INCREMENT PRIMARY KEY,
                        user_id INT NOT NULL,
                        month INT NOT NULL,
                        year INT NOT NULL,
                        base_salary DECIMAL(10,2) DEFAULT 0,
                        allowances DECIMAL(10,2) DEFAULT 0,
                        bonus DECIMAL(10,2) DEFAULT 0,
                        deductions DECIMAL(10,2) DEFAULT 0,
                        taxes DECIMAL(10,2) DEFAULT 0,
                        net_salary DECIMAL(10,2) DEFAULT 0,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                      )`;

                    const createLeave = `
                      CREATE TABLE IF NOT EXISTS leave_requests (
                        id INT AUTO_INCREMENT PRIMARY KEY,
                        user_id INT NOT NULL,
                        type VARCHAR(100),
                        start_date DATE,
                        end_date DATE,
                        reason TEXT,
                        status VARCHAR(50) DEFAULT 'Pending',
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                      )`;

                    connection.query(createAttendance, (err) => {
                      if (err) { console.error('Error creating attendance table:', err); process.exit(1); }
                      connection.query(createPayroll, (err) => {
                        if (err) { console.error('Error creating payroll table:', err); process.exit(1); }
                        connection.query(createLeave, (err) => {
                          if (err) { console.error('Error creating leave_requests table:', err); process.exit(1); }

                          // Insert planned employees with default passwords
                          const employees = [
                            { name: 'John Williams', department: 'Sales', email: 'john.williams@payrollwise.com', phone: '9000000001', password: 'john123' },
                            { name: 'Sarah Miller', department: 'Marketing', email: 'sarah.miller@payrollwise.com', phone: '9000000002', password: 'sarah123' },
                            { name: 'David Brown', department: 'Development', email: 'david.brown@payrollwise.com', phone: '9000000003', password: 'david123' },
                            { name: 'Emily Johnson', department: 'Marketing', email: 'emily.johnson@payrollwise.com', phone: '9000000004', password: 'emily123' },
                            { name: 'Michael Smith', department: 'IT', email: 'michael.smith@payrollwise.com', phone: '9000000005', password: 'michael123' }
                          ];

                          const insertEmployee = (emp, cb) => {
                            bcrypt.hash(emp.password, 10, (err, empHashed) => {
                              if (err) { console.error('Error hashing employee password:', err); process.exit(1); }
                              const insertEmpSql = `INSERT INTO users (name, email, phone, role, department, password, temp_password, status) VALUES (?,?,?,?,?,?,?,?)`;
                              connection.query(insertEmpSql, [emp.name, emp.email, emp.phone, 'Employee', emp.department, empHashed, emp.password, 'Active'], (err) => {
                                if (err) {
                                  // ignore duplicate errors so setup can be re-run safely
                                  if (err.code !== 'ER_DUP_ENTRY') {
                                    console.error('Error inserting employee:', err);
                                    process.exit(1);
                                  }
                                } else {
                                  console.log(`✓ Employee created - Name: ${emp.name}, Password: ${emp.password}`);
                                }
                                cb();
                              });
                            });
                          };

                          // Insert employees sequentially
                          let idx = 0;
                          const next = () => {
                            if (idx >= employees.length) {
                              // After all employees inserted, insert payroll data
                              const currentDate = new Date();
                              const currentMonth = currentDate.getMonth() + 1; // JS months are 0-based
                              const currentYear = currentDate.getFullYear();
                              
                              const insertPayroll = (emp, empId, cb) => {
                                const baseSalary = 3500; // Default for employees
                                const allowances = Math.round(baseSalary * 0.15);
                                const bonus = Math.round(baseSalary * 0.05);
                                const deductions = Math.round(baseSalary * 0.08);
                                const gross = baseSalary + allowances + bonus - deductions;
                                const taxes = Math.round(gross * 0.12);
                                const net = gross - taxes;
                                
                                const payrollSql = `INSERT INTO payroll (user_id, month, year, base_salary, allowances, bonus, deductions, taxes, net_salary) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
                                connection.query(payrollSql, [empId, currentMonth, currentYear, baseSalary, allowances, bonus, deductions, taxes, net], (err) => {
                                  if (err) {
                                    console.error('Error inserting payroll for', emp.name, err);
                                  } else {
                                    console.log(`✓ Payroll data inserted for ${emp.name}`);
                                  }
                                  cb();
                                });
                              };
                              
                              // Get employee IDs and insert payroll
                              connection.query("SELECT id, name FROM users WHERE role = 'Employee'", (err, empResults) => {
                                if (err) {
                                  console.error('Error fetching employees for payroll:', err);
                                  connection.end();
                                  process.exit(1);
                                }
                                
                                let payrollIdx = 0;
                                const insertNextPayroll = () => {
                                  if (payrollIdx >= empResults.length) {
                                    connection.end();
                                    console.log('\n========== Database Setup Complete ==========');
                                    console.log('\nLogin Credentials:\n');
                                    console.log('CEO Dashboard:');
                                    console.log('  Role: CEO');
                                    console.log('  Name: Aaryan');
                                    console.log('  Password: password123\n');
                                    console.log('HR Dashboard:');
                                    console.log('  Role: HR');
                                    console.log('  Name: HR Admin');
                                    console.log('  Password: hr@123456\n');
                                    console.log('Employees created: John Williams, Sarah Miller, David Brown, Emily Johnson, Michael Smith');
                                    console.log('========================================\n');
                                    process.exit(0);
                                  }
                                  
                                  const emp = empResults[payrollIdx++];
                                  insertPayroll({name: emp.name}, emp.id, insertNextPayroll);
                                };
                                insertNextPayroll();
                              });
                            }
                            insertEmployee(employees[idx++], next);
                          };
                          next();
                        });
                      });
                    });
                  });
                });
              });
            });
          });
        });
      });
    }
  );
});
