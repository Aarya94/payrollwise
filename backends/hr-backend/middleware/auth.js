const jwt = require("jsonwebtoken");

exports.auth = (req, res, next) => {
  const token = req.headers.authorization;
  if (!token) return res.sendStatus(401);
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

exports.onlyCEO = (req, res, next) => {
  if (req.user.role !== "CEO") {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
};
