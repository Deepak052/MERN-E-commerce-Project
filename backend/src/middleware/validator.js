import asyncHandler from 'express-async-handler';

/**
 * Controller boundary validator middleware
 */
export const validateBody = (schema) => {
  return asyncHandler(async (req, res, next) => {
    const errors = [];

    for (const [field, rules] of Object.entries(schema)) {
      const value = req.body[field];

      // 1. Required Check
      if (rules.required && (value === undefined || value === null || value === '')) {
        errors.push(`Field "${field}" is required.`);
        continue;
      }

      if (value !== undefined && value !== null) {
        // 2. Type Check
        if (rules.type === 'email' && !/^\S+@\S+\.\S+$/.test(value)) {
          errors.push(`Field "${field}" must be a valid email address.`);
        }
        if (rules.type === 'phone' && !/^\+?[0-9]{10,14}$/.test(value.toString().replace(/[\s-]/g, ''))) {
          errors.push(`Field "${field}" must be a valid phone number.`);
        }
        if (rules.type === 'subdomain' && !/^[a-z0-9-]+$/.test(value)) {
          errors.push(`Field "${field}" must contain lowercase letters, numbers, and dashes only.`);
        }
        if (rules.minLength && value.toString().length < rules.minLength) {
          errors.push(`Field "${field}" must be at least ${rules.minLength} characters.`);
        }
        if (rules.type === 'number' && isNaN(Number(value))) {
          errors.push(`Field "${field}" must be a numeric value.`);
        }
        if (rules.type === 'array' && !Array.isArray(value)) {
          errors.push(`Field "${field}" must be a valid array.`);
        }
      }
    }

    if (errors.length > 0) {
      res.status(400);
      return res.json({
        success: false,
        message: 'Validation failed.',
        errors,
      });
    }

    next();
  });
};
