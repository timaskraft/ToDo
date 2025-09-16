const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { AppError } = require('./errorHandler');

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return next(new AppError('Токен доступа не предоставлен', 401));
  }

  jwt.verify(token, config.jwt.secret, (err, user) => {
    if (err) {
      return next(new AppError('Недействительный токен', 403));
    }
    
    req.user = user;
    next();
  });
};

const generateToken = (payload) => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn
  });
};

module.exports = {
  authenticateToken,
  generateToken
};
