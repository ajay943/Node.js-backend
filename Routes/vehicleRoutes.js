const express = require("express");
const router = express.Router();
const vehicleController = require("../controllers/vehicleController");

/**
 * @route   GET /vehicles
 * @desc    Get all vehicles
 * @access  Public
 */
router.get("/", vehicleController.getAllVehicles);

/**
 * @route   GET /vehicles/first
 * @desc    Get first vehicle (for backward compatibility)
 * @access  Public
 */
router.get("/first", vehicleController.getFirstVehicle);

/**
 * @route   GET /vehicles/:id
 * @desc    Get a single vehicle by ID
 * @access  Public
 */
router.get("/:id", vehicleController.getVehicleById);

module.exports = router;

