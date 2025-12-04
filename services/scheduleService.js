const pool = require("../config/db");
const logger = require("../config/logger");

/**
 * Schedule Service
 * Handles all database operations related to schedules
 */

/**
 * Get all schedules from the database
 * @returns {Promise<Array>} Array of schedule records
 */
const getAllSchedules = async () => {
  try {
    const query = "SELECT * FROM schedules ORDER BY created_at DESC";
    const result = await pool.query(query);
    return result.rows;
  } catch (error) {
    logger.error("Error fetching all schedules", {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Get a single schedule by ID
 * @param {number} scheduleId
 * @returns {Promise<Object|null>}
 */
const getScheduleById = async (scheduleId) => {
  try {
    const result = await pool.query(
      "SELECT * FROM schedules WHERE schedule_id = $1",
      [scheduleId]
    );
    return result.rows[0] || null;
  } catch (error) {
    logger.error("Error fetching schedule by ID", {
      scheduleId,
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Create a new schedule
 * @param {Object} data
 * @returns {Promise<Object>} Newly created schedule
 */
const createSchedule = async (data) => {
  const {
    route_id,
    driver_id = null,
    truck_id = null,
    schedule_date = null,
    status = "Pending",
  } = data;

  try {
    const query = `
      INSERT INTO schedules
        (route_id, driver_id, truck_id, schedule_date, status)
      VALUES
        ($1, $2, $3, $4, $5)
      RETURNING *;
    `;

    const values = [route_id, driver_id, truck_id, schedule_date, status];

    const result = await pool.query(query, values);
    return result.rows[0];
  } catch (error) {
    logger.error("Error creating schedule", {
      data,
      error: error.message,
      errorCode: error.code,
      errorDetail: error.detail,
      errorConstraint: error.constraint,
      stack: error.stack,
    });
    throw error;
  }
};

module.exports = {
  getAllSchedules,
  getScheduleById,
  createSchedule,
};


