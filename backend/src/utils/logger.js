import winston from 'winston';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const logDirectory = path.join(__dirname, '..', '..', 'logs');

// Custom log formats
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    return `[${timestamp}] [${level.toUpperCase()}]: ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''}`;
  })
);

// Helper to create category-specific logger
const createCategoryLogger = (categoryName, filename) => {
  return winston.createLogger({
    level: 'info',
    format: logFormat,
    defaultMeta: { category: categoryName },
    transports: [
      new winston.transports.File({
        filename: path.join(logDirectory, filename),
        maxsize: 5242880, // 5MB
        maxFiles: 5,
      }),
      new winston.transports.Console({
        format: winston.format.combine(
          winston.format.colorize(),
          winston.format.simple()
        ),
      }),
    ],
  });
};

export const infoLogger = createCategoryLogger('INFO', 'info.log');
export const warnLogger = createCategoryLogger('WARN', 'warn.log');
export const errorLogger = createCategoryLogger('ERROR', 'error.log');
export const auditLogger = createCategoryLogger('AUDIT', 'audit.log');
export const securityLogger = createCategoryLogger('SECURITY', 'security.log');
export const paymentLogger = createCategoryLogger('PAYMENT', 'payment.log');
export const performanceLogger = createCategoryLogger('PERFORMANCE', 'performance.log');

export default {
  info: (msg, meta) => infoLogger.info(msg, meta),
  warn: (msg, meta) => warnLogger.warn(msg, meta),
  error: (msg, meta) => errorLogger.error(msg, meta),
  audit: (msg, meta) => auditLogger.info(msg, meta),
  security: (msg, meta) => securityLogger.info(msg, meta),
  payment: (msg, meta) => paymentLogger.info(msg, meta),
  performance: (msg, meta) => performanceLogger.info(msg, meta),
};
