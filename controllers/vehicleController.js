const vehicleService = require("../services/vehicleService");
const logger = require("../config/logger");

/**
 * Vehicle Controller
 * Handles HTTP requests related to vehicles/trucks
 */

/**
 * Get all vehicles
 * GET /vehicles
 */
const getAllVehicles = async (req, res) => {
  try {
    const vehicles = await vehicleService.getAllVehicles();
    res.json({
      success: true,
      data: vehicles,
      count: vehicles.length,
    });
  } catch (error) {
    logger.error("Error in getAllVehicles controller", {
      error: error.message,
      stack: error.stack,
    });
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

/**
 * Get a single vehicle by ID
 * GET /vehicles/:id
 */
const getVehicleById = async (req, res) => {
  try {
    const { id } = req.params;
    const vehicle = await vehicleService.getVehicleById(id);

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "Vehicle not found",
      });
    }

    res.json({
      success: true,
      data: vehicle,
    });
  } catch (error) {
    logger.error("Error in getVehicleById controller", {
      error: error.message,
      stack: error.stack,
    });
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

/**
 * Get first vehicle (for backward compatibility)
 * GET /vehicles/first
 */
const getFirstVehicle = async (req, res) => {
  try {
    const vehicle = await vehicleService.getFirstVehicle();

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: "No vehicles found",
      });
    }

    res.json({
      success: true,
      data: vehicle,
    });
  } catch (error) {
    logger.error("Error in getFirstVehicle controller", {
      error: error.message,
      stack: error.stack,
    });
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

module.exports = {
  getAllVehicles,
  getVehicleById,
  getFirstVehicle,
};

