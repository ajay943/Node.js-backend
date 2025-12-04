const express = require("express");
const router = express.Router();
const payrollController = require("../controllers/payrollController");

/**
 * @route   GET /api/payroll
 * @desc    Get all payroll records
 * @access  Public
 */
router.get("/", payrollController.getAllPayrolls);

/**
 * @route   GET /api/payroll/driver/:driverId
 * @desc    Get payroll records by driver ID
 * @access  Public
 */
router.get("/driver/:driverId", payrollController.getPayrollByDriverId);

/**
 * @route   GET /api/payroll/month/:month/year/:year
 * @desc    Get payroll records by month and year
 * @access  Public
 */
router.get("/month/:month/year/:year", payrollController.getPayrollByMonthYear);

/**
 * @route   GET /api/payroll/:id
 * @desc    Get a single payroll by ID
 * @access  Public
 */
router.get("/:id", payrollController.getPayrollById);

module.exports = router;

