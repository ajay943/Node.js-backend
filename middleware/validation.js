const logger = require("../config/logger");

/**
 * Validation middleware factory
 * Creates a middleware function that validates request data against a schema
 * 
 * @param {Object} schema - Validation schema with rules for each field
 * @param {string} source - Where to validate from: 'body', 'query', 'params' (default: 'body')
 * @returns {Function} Express middleware function
 */
const validate = (schema, source = "body") => {
  return (req, res, next) => {
    const data = req[source];
    const errors = [];

    // Validate each field in the schema
    for (const [field, rules] of Object.entries(schema)) {
      const value = data[field];

      // Check required fields
      if (rules.required && (value === undefined || value === null || value === "")) {
        errors.push({
          field,
          message: `${field} is required`,
        });
        continue;
      }

      // Skip validation if field is optional and not provided
      if (!rules.required && (value === undefined || value === null || value === "")) {
        continue;
      }

      // Type validation
      if (rules.type && value !== undefined && value !== null) {
        const actualType = Array.isArray(value) ? "array" : typeof value;
        if (actualType !== rules.type) {
          errors.push({
            field,
            message: `${field} must be of type ${rules.type}`,
          });
          continue;
        }
      }

      // String validations
      if (rules.type === "string" && value !== undefined && value !== null) {
        // Min length
        if (rules.minLength && value.length < rules.minLength) {
          errors.push({
            field,
            message: `${field} must be at least ${rules.minLength} characters long`,
          });
        }

        // Max length
        if (rules.maxLength && value.length > rules.maxLength) {
          errors.push({
            field,
            message: `${field} must be at most ${rules.maxLength} characters long`,
          });
        }

        // Pattern/Regex validation
        if (rules.pattern && !rules.pattern.test(value)) {
          errors.push({
            field,
            message: rules.patternMessage || `${field} format is invalid`,
          });
        }

        // Enum validation
        if (rules.enum && !rules.enum.includes(value)) {
          errors.push({
            field,
            message: `${field} must be one of: ${rules.enum.join(", ")}`,
          });
        }
      }

      // Number validations
      if (rules.type === "number" && value !== undefined && value !== null) {
        const numValue = Number(value);
        if (isNaN(numValue)) {
          errors.push({
            field,
            message: `${field} must be a valid number`,
          });
          continue;
        }

        if (rules.min !== undefined && numValue < rules.min) {
          errors.push({
            field,
            message: `${field} must be at least ${rules.min}`,
          });
        }

        if (rules.max !== undefined && numValue > rules.max) {
          errors.push({
            field,
            message: `${field} must be at most ${rules.max}`,
          });
        }
      }

      // Custom validation function
      if (rules.custom && typeof rules.custom === "function") {
        try {
          const customResult = rules.custom(value);
          if (customResult !== true) {
            errors.push({
              field,
              message: customResult || `${field} validation failed`,
            });
          }
        } catch (error) {
          logger.error(`Custom validation error for field ${field}`, {
            error: error.message,
          });
          errors.push({
            field,
            message: `${field} validation error`,
          });
        }
      }
    }

    // If there are validation errors, return them
    if (errors.length > 0) {
      logger.warn("Validation errors", { errors, source, data });
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors,
      });
    }

    // Validation passed, continue to next middleware
    next();
  };
};

/**
 * Sanitize string input to prevent XSS
 * @param {string} str - String to sanitize
 * @returns {string} Sanitized string
 */
const sanitizeString = (str) => {
  if (typeof str !== "string") return str;
  return str
    .replace(/[<>]/g, "") // Remove potential HTML tags
    .trim();
};

/**
 * Sanitize request body
 * Recursively sanitizes all string values in the request body
 * Skips multipart/form-data requests (handled by multer)
 */
const sanitizeBody = (req, res, next) => {
  // Skip sanitization for multipart/form-data (file uploads)
  // Multer handles these requests and sets req.body after parsing
  const contentType = req.get("content-type") || "";
  if (contentType.includes("multipart/form-data")) {
    return next();
  }

  // Only sanitize if body exists and is an object
  if (req.body && typeof req.body === "object") {
    const sanitize = (obj) => {
      for (const key in obj) {
        if (typeof obj[key] === "string") {
          obj[key] = sanitizeString(obj[key]);
        } else if (typeof obj[key] === "object" && obj[key] !== null) {
          sanitize(obj[key]);
        }
      }
    };
    sanitize(req.body);
  }
  next();
};

module.exports = {
  validate,
  sanitizeBody,
  sanitizeString,
};

