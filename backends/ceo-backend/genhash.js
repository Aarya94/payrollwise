const bcrypt = require('bcrypt');
const password = 'test123';
bcrypt.hash(password, 10, (err, hash) => {
  if (err) {
    console.error('Error:', err);
  } else {
    console.log('New hash for password "test123":', hash);
  }
});
