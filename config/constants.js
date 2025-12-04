/**
 * Application Constants
 * Centralized configuration values and constants
 */

module.exports = {
  // Database pool defaults
  DB_POOL: {
    MAX: 20,
    MIN: 2,
    IDLE_TIMEOUT: 30000, // 30 seconds
    CONNECTION_TIMEOUT: 2000, // 2 seconds
    STATEMENT_TIMEOUT: 30000, // 30 seconds
  },

  // Driver status options
  DRIVER_STATUS: {
    ACTIVE: "active",
    INACTIVE: "inactive",
    SUSPENDED: "suspended",
  },

  // HTTP Status Codes
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503,
  },

  // Validation patterns
  PATTERNS: {
    PHONE: /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
    DRIVER_ID: /^[a-zA-Z0-9_-]+$/,
    LICENSE_NUMBER: /^[A-Z0-9-]+$/i,
  },

  // File upload limits
  FILE_UPLOAD: {
    MAX_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_TYPES: ["image/jpeg", "image/png", "image/jpg", "application/pdf"],
  },
};

