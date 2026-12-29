/**
 * Unified success response transformer
 * @param {Object} res - Express response object
 * @param {Object} data - Payload data
 * @param {string} [message] - Friendly status message
 * @param {number} [statusCode] - HTTP status code
 * @param {Object} [meta] - Pagination or list parameters
 */
export const sendSuccess = (res, data = {}, message = 'Operation successful', statusCode = 200, meta = {}) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta,
  });
};

export default sendSuccess;
