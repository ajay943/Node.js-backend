const pool = require("../config/db");
const logger = require("../config/logger");

/**
 * Vehicle Service
 * Handles all database operations related to vehicles/trucks
 */

/**
 * Get all vehicles from the database
 * @returns {Promise<Array>} Array of vehicle records
 */
const getAllVehicles = async () => {
  try {
    // Try to order by created_at, but fall back to simple SELECT if column doesn't exist
    let query = "SELECT * FROM truck ORDER BY created_at DESC";
    
    try {
      const result = await pool.query(query);
      return result.rows;
    } catch (orderError) {
      // If created_at column doesn't exist, use simple SELECT
      if (orderError.message.includes("created_at")) {
        logger.debug("created_at column not found in truck table, using simple SELECT");
        const result = await pool.query("SELECT * FROM truck");
        return result.rows;
      }
      // Re-throw if it's a different error
      throw orderError;
    }
  } catch (error) {
    logger.error("Error fetching all vehicles", {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Get a single vehicle by ID
 * @param {string} vehicleId - The vehicle's ID
 * @returns {Promise<Object|null>} Vehicle record or null if not found
 */
const getVehicleById = async (vehicleId) => {
  try {
    const result = await pool.query("SELECT * FROM truck WHERE id = $1", [vehicleId]);
    return result.rows[0] || null;
  } catch (error) {
    logger.error("Error fetching vehicle by ID", {
      vehicleId,
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Get the first vehicle (for backward compatibility with existing endpoint)
 * @returns {Promise<Object|null>} First vehicle record or null if not found
 */
const getFirstVehicle = async () => {
  try {
    const result = await pool.query("SELECT * FROM truck LIMIT 1");
    return result.rows[0] || null;
  } catch (error) {
    logger.error("Error fetching first vehicle", {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

module.exports = {
  getAllVehicles,
  getVehicleById,
  getFirstVehicle,
};

