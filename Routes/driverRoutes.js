const express = require("express");
const router = express.Router();
const driverController = require("../controllers/driverController");
const { validate, sanitizeBody } = require("../middleware/validation");
const { addDriverSchemaFlexible } = require("../middleware/validationSchemas");
const multer = require("multer");
const path = require("path");

/**
 * Multer configuration for file uploads
 * Stores files in ./uploads directory
 */
const upload = multer({
  dest: path.join(__dirname, "..", "uploads"),
});

/**
 * @route   GET /drivers
 * @desc    Get all drivers
 * @access  Public
 */
router.get("/", driverController.getAllDrivers);

/**
 * @route   GET /drivers/:id
 * @desc    Get a single driver by ID
 * @access  Public
 */
router.get("/:id", driverController.getDriverById);

/**
 * @route   POST /drivers
 * @desc    Add a new driver
 * @access  Public
 * @note    Accepts multipart/form-data with optional files: driverLicense, medicalCertificate
 */
router.post(
  "/",
  upload.fields([
    { name: "driverLicense", maxCount: 1 },
    { name: "driver_license_file", maxCount: 1 },
    { name: "medicalCertificate", maxCount: 1 },
    { name: "medical_file", maxCount: 1 },
  ]),
  sanitizeBody,
  driverController.addDriver
);

/**
 * @route   PUT /drivers/:id
 * @desc    Update a driver
 * @access  Public
 */
router.put("/:id", sanitizeBody, driverController.updateDriver);

/**
 * @route   DELETE /drivers/:id
 * @desc    Delete a driver
 * @access  Public
 */
router.delete("/:id", driverController.deleteDriver);

module.exports = router;

