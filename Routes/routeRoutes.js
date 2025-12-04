const express = require("express");
const router = express.Router();
const routeController = require("../controllers/routeController");

/**
 * @route   GET /routes
 * @desc    Get all routes
 * @access  Public
 */
router.get("/", routeController.getAllRoutes);

/**
 * @route   GET /routes/locations
 * @desc    Get all available locations for origin and destination
 * @access  Public
 */
router.get("/locations", routeController.getAvailableLocations);

/**
 * @route   GET /routes/:id
 * @desc    Get a single route by ID
 * @access  Public
 */
router.get("/:id", routeController.getRouteById);

/**
 * @route   POST /routes
 * @desc    Create a new route with start and end locations
 * @access  Public
 */
router.post("/", routeController.createRoute);

module.exports = router;

