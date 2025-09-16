const logger = require('../utils/logger');

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

const handleValidationError = (err) => {
  const errors = Object.values(err.details).map(detail => detail.message);
  const message = `Валидация не пройдена: ${errors.join(', ')}`;
  return new AppError(message, 400);
};

const handleDatabaseError = (err) => {
  if (err.code === '23505') {
    return new AppError('Запись с такими данными уже существует', 409);
  }
  if (err.code === '23503') {
    return new AppError('Нарушение внешнего ключа', 400);
  }
  return new AppError('Ошибка базы данных', 500);
};

const sendErrorDev = (err, res) => {
  res.status(err.statusCode).json({
    status: 'error',
    error: err,
    message: err.message,
    stack: err.stack
  });
};

const sendErrorProd = (err, res) => {
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: 'error',
      message: err.message
    });
  } else {
    logger.error('Неожиданная ошибка:', err);
    
    res.status(500).json({
      status: 'error',
      message: 'Что-то пошло не так!'
    });
  }
};

const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  
  logger.error('Ошибка:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method
  });

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, res);
  } else {
    let error = { ...err };
    error.message = err.message;

    if (err.name === 'ValidationError') {
      error = handleValidationError(err);
    }
    
    if (err.code && err.code.startsWith('23')) {
      error = handleDatabaseError(err);
    }

    sendErrorProd(error, res);
  }
};

module.exports = {
  AppError,
  errorHandler
};
