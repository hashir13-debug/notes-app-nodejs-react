const jwt = require('jsonwebtoken');
const AppError = require('../errors/AppError');

const JWT_SECRET = process.env.JWT_SECRET || 'notes-app-dev-secret-key-change-in-prod';

function authenticate(req, _res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication token is missing.', 401));
  }

  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = {
      id: decoded.userId,
      email: decoded.email,
      fullName: decoded.fullName,
    };
    return next();
  } catch {
    return next(new AppError('Invalid or expired authentication token.', 401));
  }
}

module.exports = { authenticate, JWT_SECRET };
