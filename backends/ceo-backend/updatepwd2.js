const mysql = require('mysql2/promise');

async function updatePassword() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Aaryan@2003',
    database: 'payrollwise'
  });

  const hash = '$2b$10$.6lkaFLjUY0QekacqrZicu9Mknd20GabzQjWltKKUxMcdhn.4l.gO';
  
  try {
    const [result] = await connection.execute(
      'UPDATE users SET password = ? WHERE id = 8',
      [hash]
    );
    console.log('Updated rows:', result.affectedRows);
    
    const [rows] = await connection.execute(
      'SELECT id, name, password FROM users WHERE id = 8'
    );
    console.log('Updated record:', rows[0]);
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await connection.end();
  }
}

updatePassword();
