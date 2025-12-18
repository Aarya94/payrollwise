const mysql = require('mysql2/promise');

async function updatePassword() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Aaryan@2003',
    database: 'payrollwise'
  });

  const hash = '$2b$10$g078rCxRl8YtJjq9ViP2A.6XLOJ8k0E9/UQLTByymsm.bd53UJYqu';
  
  try {
    const [result] = await connection.execute(
      'UPDATE users SET password = ? WHERE id = 13',
      [hash]
    );
    console.log('Updated rows:', result.affectedRows);
    
    const [rows] = await connection.execute(
      'SELECT id, name, role, password FROM users WHERE id = 13'
    );
    console.log('Updated record:', rows[0]);
  } catch (err) {
    console.error('Error:', err);
  } finally {
    await connection.end();
  }
}

updatePassword();
