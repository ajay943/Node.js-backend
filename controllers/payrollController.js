const payrollService = require("../services/payrollService");
const logger = require("../config/logger");

/**
 * Payroll Controller
 * Handles HTTP requests related to payroll
 */

/**
 * Get all payroll records
 * GET /api/payroll
 */
const getAllPayrolls = async (req, res) => {
  try {
    const payrolls = await payrollService.getAllPayrolls();
    res.json({
      success: true,
      data: payrolls,
      count: payrolls.length,
    });
  } catch (error) {
    logger.error("Error in getAllPayrolls controller", {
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
 * Get a single payroll by ID
 * GET /api/payroll/:id
 */
const getPayrollById = async (req, res) => {
  try {
    const { id } = req.params;
    const payroll = await payrollService.getPayrollById(id);

    if (!payroll) {
      return res.status(404).json({
        success: false,
        message: "Payroll not found",
      });
    }

    res.json({
      success: true,
      data: payroll,
    });
  } catch (error) {
    logger.error("Error in getPayrollById controller", {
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
 * Get payroll records by driver ID
 * GET /api/payroll/driver/:driverId
 */
const getPayrollByDriverId = async (req, res) => {
  try {
    const { driverId } = req.params;
    const payrolls = await payrollService.getPayrollByDriverId(driverId);

    res.json({
      success: true,
      data: payrolls,
      count: payrolls.length,
    });
  } catch (error) {
    logger.error("Error in getPayrollByDriverId controller", {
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
 * Get payroll records by month and year
 * GET /api/payroll/month/:month/year/:year
 * GET /api/payroll?month=January&year=2025
 */
const getPayrollByMonthYear = async (req, res) => {
  try {
    const month = req.params.month || req.query.month;
    const year = req.params.year ? parseInt(req.params.year) : parseInt(req.query.year);

    if (!month || !year) {
      return res.status(400).json({
        success: false,
        message: "month and year are required",
      });
    }

    const payrolls = await payrollService.getPayrollByMonthYear(month, year);

    res.json({
      success: true,
      data: payrolls,
      count: payrolls.length,
    });
  } catch (error) {
    logger.error("Error in getPayrollByMonthYear controller", {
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
  getAllPayrolls,
  getPayrollById,
  getPayrollByDriverId,
  getPayrollByMonthYear,
};

