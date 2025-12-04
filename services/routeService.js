const pool = require("../config/db");
const logger = require("../config/logger");

/**
 * Route Service
 * Handles all database operations related to routes
 */

/**
 * Get all routes from the database
 * @returns {Promise<Array>} Array of route records
 */
const getAllRoutes = async () => {
  try {
    // Try to order by created_at, but fall back to simple SELECT if column doesn't exist
    let query = "SELECT * FROM routes ORDER BY created_at DESC";
    
    try {
      const result = await pool.query(query);
      return result.rows;
    } catch (orderError) {
      // If created_at column doesn't exist, use simple SELECT
      if (orderError.message.includes("created_at")) {
        logger.debug("created_at column not found, using simple SELECT");
        const result = await pool.query("SELECT * FROM routes");
        return result.rows;
      }
      // Re-throw if it's a different error
      throw orderError;
    }
  } catch (error) {
    logger.error("Error fetching all routes", {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Get a single route by ID
 * @param {string} routeId - The route's ID
 * @returns {Promise<Object|null>} Route record or null if not found
 */
const getRouteById = async (routeId) => {
  try {
    const result = await pool.query("SELECT * FROM routes WHERE id = $1", [routeId]);
    return result.rows[0] || null;
  } catch (error) {
    logger.error("Error fetching route by ID", {
      routeId,
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Create a new route with start and end locations
 * @param {Object} routeData - Route information
 * @param {string} routeData.start_location - Starting location (e.g., "Hyderabad")
 * @param {string} routeData.end_location - Ending location (e.g., "Bangalore")
 * @param {string} [routeData.route_name] - Optional route name
 * @param {string} [routeData.route_code] - Optional route code
 * @param {number} [routeData.distance] - Optional distance in km
 * @param {number} [routeData.estimated_time] - Optional estimated time in hours
 * @returns {Promise<Object>} Created route record
 */
const createRoute = async (routeData) => {
  const {
    start_location,
    end_location,
    route_name,
    route_code,
    distance,
    estimated_time,
  } = routeData;

  try {
    // Check if route_name is provided, otherwise generate from locations
    const finalRouteName = route_name || `${start_location} to ${end_location}`;
    
    // Check if route_code is provided, otherwise generate from locations
    const finalRouteCode = route_code || `${start_location.substring(0, 3).toUpperCase()}-${end_location.substring(0, 3).toUpperCase()}`;

    // Try to insert with all possible column combinations
    // First, try with start_location and end_location
    let query = `
      INSERT INTO routes (start_location, end_location, route_name, route_code, distance, estimated_time, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
      RETURNING *;
    `;

    const values = [
      start_location,
      end_location,
      finalRouteName,
      finalRouteCode,
      distance || null,
      estimated_time || null,
    ];

    try {
      const result = await pool.query(query, values);
      logger.info("Route created successfully", { 
        route_name: finalRouteName,
        start_location,
        end_location 
      });
      return result.rows[0];
    } catch (insertError) {
      // If columns don't exist, try with alternative column names
      if (insertError.message.includes("start_location") || insertError.message.includes("end_location")) {
        // Try with start_point and end_point
        query = `
          INSERT INTO routes (start_point, end_point, route_name, route_code, distance, estimated_time, created_at, updated_at)
          VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
          RETURNING *;
        `;
        const result = await pool.query(query, values);
        return result.rows[0];
      } else if (insertError.message.includes("route_name")) {
        // Try without route_name
        query = `
          INSERT INTO routes (start_location, end_location, route_code, distance, estimated_time, created_at, updated_at)
          VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
          RETURNING *;
        `;
        const values2 = [start_location, end_location, finalRouteCode, distance || null, estimated_time || null];
        const result = await pool.query(query, values2);
        return result.rows[0];
      } else {
        // Try minimal insert
        query = `
          INSERT INTO routes (start_location, end_location, created_at, updated_at)
          VALUES ($1, $2, NOW(), NOW())
          RETURNING *;
        `;
        const values3 = [start_location, end_location];
        const result = await pool.query(query, values3);
        return result.rows[0];
      }
    }
  } catch (error) {
    logger.error("Error creating route", {
      routeData,
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Get all available locations (unique start and end locations from routes)
 * Always returns the 5 predefined locations
 * @returns {Promise<Array>} Array of unique location names
 */
const getAvailableLocations = async () => {
  // Always return the 5 predefined locations
  const predefinedLocations = [
    "Hyderabad",
    "Bangalore",
    "Pune",
    "Mumbai",
    "Delhi"
  ];

  try {
    // Try to get unique locations from existing routes in database
    let query = `
      SELECT DISTINCT location 
      FROM (
        SELECT start_location as location FROM routes WHERE start_location IS NOT NULL AND start_location != ''
        UNION
        SELECT end_location as location FROM routes WHERE end_location IS NOT NULL AND end_location != ''
      ) AS all_locations
      WHERE location IS NOT NULL AND location != ''
      ORDER BY location;
    `;
    
    try {
      const result = await pool.query(query);
      const dbLocations = result.rows
        .map(row => row.location)
        .filter(loc => loc && loc.trim() !== '')
        .map(loc => loc.trim());
      
      // Combine database locations with predefined locations, remove duplicates
      const allLocations = [...new Set([...predefinedLocations, ...dbLocations])];
      
      // Sort and return (predefined locations first, then any additional from DB)
      return allLocations.sort();
    } catch (dbError) {
      // If query fails, just return predefined locations
      logger.debug("Could not fetch locations from database, using predefined list", { error: dbError.message });
      return predefinedLocations;
    }
  } catch (error) {
    logger.error("Error fetching available locations", {
      error: error.message,
      stack: error.stack,
    });
    // Return predefined locations as fallback
    return predefinedLocations;
  }
};

module.exports = {
  getAllRoutes,
  getRouteById,
  createRoute,
  getAvailableLocations,
};

