const driverService = require("../services/driverService");
const logger = require("../config/logger");

/**
 * Driver Controller
 * Handles HTTP requests related to drivers
 */

/**
 * Get all drivers
 * GET /drivers
 */
const getAllDrivers = async (req, res) => {
  try {
    const drivers = await driverService.getAllDrivers();
    res.json({
      success: true,
      data: drivers,
      count: drivers.length,
    });
  } catch (error) {
    logger.error("Error in getAllDrivers controller", {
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
 * Get a single driver by ID
 * GET /drivers/:id
 */
const getDriverById = async (req, res) => {
  try {
    const { id } = req.params;
    const driver = await driverService.getDriverById(id);

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    res.json({
      success: true,
      data: driver,
    });
  } catch (error) {
    logger.error("Error in getDriverById controller", {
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
 * Add a new driver
 * POST /drivers
 */
const addDriver = async (req, res) => {
  try {
    const body = req.body || {}; // Ensure body exists

    // Normalize field names (support both camelCase and snake_case)
    const driverData = {
      name: body.addname || body.name,
      driver_id: body.driverId || body.driver_id,
      phone: body.phone,
      address: body.address,
      license_number: body.licenseNumber || body.license_number,
      status: body.status || "active",
      driver_license_file:
        req.files?.driverLicense?.[0]?.filename ||
        req.files?.driver_license_file?.[0]?.filename ||
        null,
      medical_file:
        req.files?.medicalCertificate?.[0]?.filename ||
        req.files?.medical_file?.[0]?.filename ||
        null,
    };

    // Check if driver_id already exists
    const existingDriver = await driverService.getDriverByDriverId(driverData.driver_id);
    if (existingDriver) {
      return res.status(409).json({
        success: false,
        message: "Driver with this ID already exists",
      });
    }

    const driver = await driverService.addDriver(driverData);

    res.status(201).json({
      success: true,
      message: "Driver added successfully",
      data: driver,
    });
  } catch (error) {
    logger.error("Error in addDriver controller", {
      error: error.message,
      stack: error.stack,
      body: req.body,
    });

    // Handle unique constraint violations
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Driver with this ID or license number already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

/**
 * Update a driver
 * PUT /drivers/:id
 */
const updateDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const driver = await driverService.updateDriver(id, updateData);

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    res.json({
      success: true,
      message: "Driver updated successfully",
      data: driver,
    });
  } catch (error) {
    logger.error("Error in updateDriver controller", {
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
 * Delete a driver
 * DELETE /drivers/:id
 */
const deleteDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await driverService.deleteDriver(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Driver not found",
      });
    }

    res.json({
      success: true,
      message: "Driver deleted successfully",
    });
  } catch (error) {
    logger.error("Error in deleteDriver controller", {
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
  getAllDrivers,
  getDriverById,
  addDriver,
  updateDriver,
  deleteDriver,
};

