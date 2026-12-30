const jwt = require('jsonwebtoken');

// Custom middleware 1: log every request with its status and duration
exports.logger = (req, res, next) => {
  const start = Date.now();
  res.on('finish', () =>
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`));
  next();
};

// Custom middleware 2: allow only requests with a valid token
exports.auth = (req, res, next) => {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) return res.status(401).json({ error: 'Please log in.' });
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).userId;
    next();
  } catch {
    res.status(401).json({ error: 'Session expired. Please log in again.' });
  }
};
