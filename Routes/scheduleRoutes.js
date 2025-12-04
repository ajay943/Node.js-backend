const express = require("express");
const router = express.Router();
const scheduleController = require("../controllers/scheduleController");

/**
 * @route   GET /api/schedules
 * @desc    Get all schedules
 * @access  Public
 */
router.get("/", scheduleController.getAllSchedules);

/**
 * @route   GET /api/schedules/:id
 * @desc    Get a single schedule by ID
 * @access  Public
 */
router.get("/:id", scheduleController.getScheduleById);

/**
 * @route   POST /api/schedules
 * @desc    Create a new schedule
 * @access  Public (secure with auth in future if needed)
 */
router.post("/", scheduleController.createSchedule);

module.exports = router;


