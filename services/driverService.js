const pool = require("../config/db");
const logger = require("../config/logger");

/**
 * Driver Service
 * Handles all database operations related to drivers
 */

/**
 * Get all drivers from the database
 * @returns {Promise<Array>} Array of driver records
 */
const getAllDrivers = async () => {
  try {
    const result = await pool.query("SELECT * FROM drivers ORDER BY created_at DESC");
    return result.rows;
  } catch (error) {
    logger.error("Error fetching all drivers", {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Get a single driver by ID
 * @param {string} driverId - The driver's ID
 * @returns {Promise<Object|null>} Driver record or null if not found
 */
const getDriverById = async (driverId) => {
  try {
    const result = await pool.query("SELECT * FROM drivers WHERE id = $1", [driverId]);
    return result.rows[0] || null;
  } catch (error) {
    logger.error("Error fetching driver by ID", {
      driverId,
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Get a driver by driver_id (unique identifier)
 * @param {string} driverId - The driver's unique identifier
 * @returns {Promise<Object|null>} Driver record or null if not found
 */
const getDriverByDriverId = async (driverId) => {
  try {
    const result = await pool.query("SELECT * FROM drivers WHERE driver_id = $1", [driverId]);
    return result.rows[0] || null;
  } catch (error) {
    logger.error("Error fetching driver by driver_id", {
      driverId,
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Add a new driver to the database
 * @param {Object} driverData - Driver information
 * @param {string} driverData.name - Driver's full name
 * @param {string} driverData.driver_id - Driver's unique identifier
 * @param {string} driverData.phone - Driver's phone number
 * @param {string} [driverData.address] - Driver's address
 * @param {string} driverData.license_number - Driver's license number
 * @param {string} [driverData.driver_license_file] - Filename of uploaded license file
 * @param {string} [driverData.medical_file] - Filename of uploaded medical certificate
 * @param {string} [driverData.status] - Driver status (default: 'active')
 * @returns {Promise<Object>} Created driver record
 */
const addDriver = async (driverData) => {
  const {
    name,
    driver_id,
    phone,
    address,
    license_number,
    driver_license_file,
    medical_file,
    status = "active",
  } = driverData;

  try {
    const insertQuery = `
      INSERT INTO drivers
      (id, name, driver_id, phone, address, license_number, driver_license_file, medical_file, status, created_at, updated_at)
      VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
      RETURNING *;
    `;

    const params = [
      name,
      driver_id,
      phone,
      address || null,
      license_number,
      driver_license_file || null,
      medical_file || null,
      status,
    ];

    const result = await pool.query(insertQuery, params);
    logger.info("Driver added successfully", { driver_id: result.rows[0].driver_id });
    return result.rows[0];
  } catch (error) {
    logger.error("Error adding driver", {
      driverData,
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Update an existing driver
 * @param {string} driverId - The driver's ID
 * @param {Object} updateData - Fields to update
 * @returns {Promise<Object|null>} Updated driver record or null if not found
 */
const updateDriver = async (driverId, updateData) => {
  try {
    const allowedFields = [
      "name",
      "phone",
      "address",
      "license_number",
      "driver_license_file",
      "medical_file",
      "status",
    ];
    const updates = [];
    const values = [];
    let paramIndex = 1;

    for (const [key, value] of Object.entries(updateData)) {
      if (allowedFields.includes(key) && value !== undefined) {
        updates.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    }

    if (updates.length === 0) {
      throw new Error("No valid fields to update");
    }

    updates.push(`updated_at = NOW()`);
    values.push(driverId);

    const updateQuery = `
      UPDATE drivers
      SET ${updates.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *;
    `;

    const result = await pool.query(updateQuery, values);
    return result.rows[0] || null;
  } catch (error) {
    logger.error("Error updating driver", {
      driverId,
      updateData,
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Delete a driver by ID
 * @param {string} driverId - The driver's ID
 * @returns {Promise<boolean>} True if driver was deleted, false if not found
 */
const deleteDriver = async (driverId) => {
  try {
    const result = await pool.query("DELETE FROM drivers WHERE id = $1 RETURNING id", [driverId]);
    return result.rows.length > 0;
  } catch (error) {
    logger.error("Error deleting driver", {
      driverId,
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

module.exports = {
  getAllDrivers,
  getDriverById,
  getDriverByDriverId,
  addDriver,
  updateDriver,
  deleteDriver,
};

