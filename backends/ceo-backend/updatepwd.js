const db = require('./db');

const newHash = '$2b$10$.6lkaFLjUY0QekacqrZicu9Mknd20GabzQjWltKKUxMcdhn.4l.gO';

db.query('UPDATE users SET password = ? WHERE id = 8', [newHash], (err) => {
  if (err) {
    console.error('Error updating password:', err);
  } else {
    console.log('Password updated successfully for user ID 8');
    console.log('Password hash set to:', newHash);
  }
  process.exit(0);
});
