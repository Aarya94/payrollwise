const bcrypt = require('bcrypt');

bcrypt.hash('Anwesha@123', 10, (err, hash) => {
  if (err) console.error(err);
  else console.log('Hashed password:', hash);
});
