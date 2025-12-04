const routeService = require("../services/routeService");
const logger = require("../config/logger");

/**
 * Route Controller
 * Handles HTTP requests related to routes
 */

/**
 * Get all routes
 * GET /routes
 */
const getAllRoutes = async (req, res) => {
  try {
    const routes = await routeService.getAllRoutes();
    res.json({
      success: true,
      data: routes,
      count: routes.length,
    });
  } catch (error) {
    logger.error("Error in getAllRoutes controller", {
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
 * Get a single route by ID
 * GET /routes/:id
 */
const getRouteById = async (req, res) => {
  try {
    const { id } = req.params;
    const route = await routeService.getRouteById(id);

    if (!route) {
      return res.status(404).json({
        success: false,
        message: "Route not found",
      });
    }

    res.json({
      success: true,
      data: route,
    });
  } catch (error) {
    logger.error("Error in getRouteById controller", {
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
 * Create a new route
 * POST /routes
 */
const createRoute = async (req, res) => {
  try {
    const body = req.body || {};

    if (!body.start_location || !body.end_location) {
      return res.status(400).json({
        success: false,
        message: "start_location and end_location are required",
      });
    }

    const routeData = {
      start_location: body.start_location,
      end_location: body.end_location,
      route_name: body.route_name,
      route_code: body.route_code,
      distance: body.distance,
      estimated_time: body.estimated_time,
    };

    const newRoute = await routeService.createRoute(routeData);

    res.status(201).json({
      success: true,
      message: "Route created successfully",
      data: newRoute,
    });
  } catch (error) {
    logger.error("Error in createRoute controller", {
      error: error.message,
      stack: error.stack,
      body: req.body,
    });

    // Handle unique constraint violations
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Route with these locations already exists",
        error: error.message,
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
 * Get all available locations
 * GET /routes/locations
 */
const getAvailableLocations = async (req, res) => {
  try {
    const locations = await routeService.getAvailableLocations();
    res.json({
      success: true,
      data: locations,
      count: locations.length,
    });
  } catch (error) {
    logger.error("Error in getAvailableLocations controller", {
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
  getAllRoutes,
  getRouteById,
  createRoute,
  getAvailableLocations,
};

