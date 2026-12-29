import { errorLogger } from '../utils/logger.js';

export const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

export const errorHandler = (err, req, res, next) => {
  // Add proper console logging to terminal
  console.error('SERVER ERROR CAUGHT IN MIDDLEWARE:', err);

  let statusCode = res.statusCode === 200 ? (err.statusCode || 500) : res.statusCode;
  let message = err.message || (err.toString && err.toString()) || 'Internal Server Error';
  let errorCode = 'INTERNAL_SERVER_ERROR';

  // Mongoose bad ObjectId
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 404;
    message = 'Resource not found';
    errorCode = 'RESOURCE_NOT_FOUND';
  }
  
  // Mongoose Validation Error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((val) => val.message).join(', ');
    errorCode = 'VALIDATION_ERROR';
  }

  // Duplicate Key Error
  if (err.code === 11000) {
    statusCode = 400;
    message = 'Duplicate record entry detected';
    errorCode = 'DUPLICATE_KEY_ERROR';
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token, please login again';
    errorCode = 'INVALID_TOKEN';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired, please login again';
    errorCode = 'TOKEN_EXPIRED';
  }

  // Log error using Winston
  errorLogger.error(`${req.method} ${req.originalUrl} - Status: ${statusCode} | Message: ${message}`, {
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
  });

  res.status(statusCode).json({
    success: false,
    message,
    errorCode,
    errors: err.errors ? Object.values(err.errors).map((val) => val.message) : [message],
  });
};
