/**
 * Validation schemas for different endpoints
 * These schemas define the validation rules for request data
 */

// Phone number validation pattern
const phonePattern = /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/;

// Driver ID validation pattern (alphanumeric with optional dashes/underscores)
const driverIdPattern = /^[a-zA-Z0-9_-]+$/;

// License number validation pattern
const licenseNumberPattern = /^[A-Z0-9-]+$/i;

/**
 * Schema for adding a new driver
 */
const addDriverSchema = {
  name: {
    type: "string",
    required: true,
    minLength: 2,
    maxLength: 100,
  },
  driverId: {
    type: "string",
    required: true,
    minLength: 1,
    maxLength: 50,
    pattern: driverIdPattern,
    patternMessage: "Driver ID must be alphanumeric and may contain dashes or underscores",
  },
  phone: {
    type: "string",
    required: true,
    pattern: phonePattern,
    patternMessage: "Phone number format is invalid",
  },
  address: {
    type: "string",
    required: false,
    maxLength: 500,
  },
  licenseNumber: {
    type: "string",
    required: true,
    minLength: 5,
    maxLength: 50,
    pattern: licenseNumberPattern,
    patternMessage: "License number format is invalid",
  },
  status: {
    type: "string",
    required: false,
    enum: ["active", "inactive", "suspended"],
    default: "active",
  },
};

/**
 * Alternative schema that accepts both camelCase and snake_case field names
 * This is useful for backward compatibility
 */
const addDriverSchemaFlexible = {
  name: {
    type: "string",
    required: true,
    minLength: 2,
    maxLength: 100,
  },
  driver_id: {
    type: "string",
    required: false, // Will be checked via custom validation
    minLength: 1,
    maxLength: 50,
    pattern: driverIdPattern,
    patternMessage: "Driver ID must be alphanumeric and may contain dashes or underscores",
  },
  driverId: {
    type: "string",
    required: false, // Will be checked via custom validation
    minLength: 1,
    maxLength: 50,
    pattern: driverIdPattern,
    patternMessage: "Driver ID must be alphanumeric and may contain dashes or underscores",
  },
  phone: {
    type: "string",
    required: true,
    pattern: phonePattern,
    patternMessage: "Phone number format is invalid",
  },
  address: {
    type: "string",
    required: false,
    maxLength: 500,
  },
  license_number: {
    type: "string",
    required: false, // Will be checked via custom validation
    minLength: 5,
    maxLength: 50,
    pattern: licenseNumberPattern,
    patternMessage: "License number format is invalid",
  },
  licenseNumber: {
    type: "string",
    required: false, // Will be checked via custom validation
    minLength: 5,
    maxLength: 50,
    pattern: licenseNumberPattern,
    patternMessage: "License number format is invalid",
  },
  status: {
    type: "string",
    required: false,
    enum: ["active", "inactive", "suspended"],
    default: "active",
  },
};

module.exports = {
  addDriverSchema,
  addDriverSchemaFlexible,
  phonePattern,
  driverIdPattern,
  licenseNumberPattern,
};

