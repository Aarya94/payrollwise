const jwt = require("jsonwebtoken");

exports.auth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  console.log('Auth header received:', authHeader);

  const token = authHeader?.split(' ')[1];
  console.log('Token extracted:', token ? 'present' : 'missing');

  if (!token) {
    console.log('No token provided');
    return res.status(401).json({ message: "No token provided" });
  }

  jwt.verify(token, process.env.JWT_SECRET || "payrollwise_secret", (err, user) => {
    if (err) {
      console.log('Token verification failed:', err.message);
      return res.status(403).json({ message: "Invalid token" });
    }
    console.log('Token verified for user:', user.name);
    req.user = user;
    next();
  });
};