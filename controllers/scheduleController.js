const scheduleService = require("../services/scheduleService");
const logger = require("../config/logger");

/**
 * Schedule Controller
 * Handles HTTP requests related to schedules
 */

/**
 * Get all schedules
 * GET /api/schedules
 */
const getAllSchedules = async (req, res) => {
  try {
    const schedules = await scheduleService.getAllSchedules();
    res.json({
      success: true,
      data: schedules,
      count: schedules.length,
    });
  } catch (error) {
    logger.error("Error in getAllSchedules controller", {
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
 * Get a single schedule by ID
 * GET /api/schedules/:id
 */
const getScheduleById = async (req, res) => {
  try {
    const { id } = req.params;
    const schedule = await scheduleService.getScheduleById(id);

    if (!schedule) {
      return res.status(404).json({
        success: false,
        message: "Schedule not found",
      });
    }

    res.json({
      success: true,
      data: schedule,
    });
  } catch (error) {
    logger.error("Error in getScheduleById controller", {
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
 * Create a new schedule
 * POST /api/schedules
 */
const createSchedule = async (req, res) => {
  try {
    const body = req.body || {};
    const pool = require("../config/db");

    if (!body.route_id) {
      return res.status(400).json({
        success: false,
        message: "route_id is required",
      });
    }

    // Handle route_id - convert to integer if needed
    let routeId = body.route_id;
    if (typeof routeId === 'string' && !isNaN(parseInt(routeId))) {
      routeId = parseInt(routeId);
    }

    // Handle driver_id - convert UUID to integer if needed
    let driverId = body.driver_id;
    if (driverId) {
      if (typeof driverId === 'string') {
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (uuidRegex.test(driverId)) {
          // It's a UUID - convert to integer
          try {
            const driverResult = await pool.query(
              "SELECT *, ROW_NUMBER() OVER (ORDER BY created_at) as row_num FROM drivers WHERE id::text = $1 LIMIT 1",
              [driverId]
            );
            if (driverResult.rows.length > 0) {
              const driver = driverResult.rows[0];
              if (driver.driver_number && typeof driver.driver_number === 'number') {
                driverId = driver.driver_number;
              } else if (driver.driver_id && typeof driver.driver_id === 'number') {
                driverId = driver.driver_id;
              } else if (driver.row_num && typeof driver.row_num === 'number') {
                driverId = driver.row_num;
              } else {
                const seqResult = await pool.query(
                  `SELECT COUNT(*) + 1 as seq_id FROM drivers WHERE created_at < (SELECT created_at FROM drivers WHERE id::text = $1)`,
                  [driverId]
                );
                if (seqResult.rows.length > 0 && seqResult.rows[0].seq_id) {
                  driverId = parseInt(seqResult.rows[0].seq_id);
                } else {
                  return res.status(400).json({
                    success: false,
                    message: `Driver UUID "${driverId}" found, but schedules table requires an integer driver_id. Please use integer driver_id or add driver_number field to drivers table.`,
                  });
                }
              }
            } else {
              return res.status(400).json({
                success: false,
                message: `Driver with UUID "${driverId}" not found`,
              });
            }
          } catch (lookupError) {
            logger.error("Error looking up driver by UUID", { driverId, error: lookupError.message });
            return res.status(400).json({
              success: false,
              message: `Invalid driver_id: "${driverId}". Please provide a valid integer driver_id.`,
            });
          }
        } else if (!isNaN(parseInt(driverId))) {
          driverId = parseInt(driverId);
        }
      }
      // Final validation - ensure it's an integer
      if (driverId !== null && (typeof driverId !== 'number' || isNaN(driverId))) {
        return res.status(400).json({
          success: false,
          message: `Invalid driver_id: must be a number, got ${typeof driverId === 'string' ? driverId : JSON.stringify(driverId)}`,
        });
      }
    } else {
      driverId = null;
    }

    // Handle truck_id - convert UUID to integer if needed
    let truckId = body.truck_id;
    if (truckId) {
      if (typeof truckId === 'string') {
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (uuidRegex.test(truckId)) {
          // It's a UUID - try to convert to integer
          try {
            const truckResult = await pool.query(
              "SELECT *, ROW_NUMBER() OVER (ORDER BY created_at) as row_num FROM truck WHERE id::text = $1 LIMIT 1",
              [truckId]
            );
            if (truckResult.rows.length > 0) {
              const truck = truckResult.rows[0];
              if (truck.truck_number && typeof truck.truck_number === 'number') {
                truckId = truck.truck_number;
              } else if (truck.row_num && typeof truck.row_num === 'number') {
                truckId = truck.row_num;
              } else {
                const seqResult = await pool.query(
                  `SELECT COUNT(*) + 1 as seq_id FROM truck WHERE created_at < (SELECT created_at FROM truck WHERE id::text = $1)`,
                  [truckId]
                );
                if (seqResult.rows.length > 0 && seqResult.rows[0].seq_id) {
                  truckId = parseInt(seqResult.rows[0].seq_id);
                } else {
                  return res.status(400).json({
                    success: false,
                    message: `Truck UUID "${truckId}" found, but schedules table requires an integer truck_id.`,
                  });
                }
              }
            } else {
              return res.status(400).json({
                success: false,
                message: `Truck with UUID "${truckId}" not found`,
              });
            }
          } catch (lookupError) {
            return res.status(400).json({
              success: false,
              message: `Invalid truck_id: "${truckId}". Please provide a valid integer truck_id.`,
            });
          }
        } else if (!isNaN(parseInt(truckId))) {
          truckId = parseInt(truckId);
        }
      }
      if (truckId !== null && (typeof truckId !== 'number' || isNaN(truckId))) {
        return res.status(400).json({
          success: false,
          message: `Invalid truck_id: must be a number, got ${typeof truckId === 'string' ? truckId : JSON.stringify(truckId)}`,
        });
      }
    } else {
      truckId = null;
    }

    const scheduleData = {
      route_id: routeId,
      driver_id: driverId,
      truck_id: truckId,
      schedule_date: body.schedule_date, // optional; DB default will be used if null
      status: body.status || "Pending",
    };

    const newSchedule = await scheduleService.createSchedule(scheduleData);

    res.status(201).json({
      success: true,
      message: "Schedule created successfully",
      data: newSchedule,
    });
  } catch (error) {
    logger.error("Error in createSchedule controller", {
      error: error.message,
      stack: error.stack,
      body: req.body,
    });
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

module.exports = {
  getAllSchedules,
  getScheduleById,
  createSchedule,
};


