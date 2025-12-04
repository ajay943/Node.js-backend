const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const logger = require("./config/logger");
const { sanitizeBody } = require("./middleware/validation");

// Load environment variables
dotenv.config();

// Import database connection pool
const pool = require("./config/db");

// Import route handlers
const driverRoutes = require("./Routes/driverRoutes");
const routeRoutes = require("./Routes/routeRoutes");
const vehicleRoutes = require("./Routes/vehicleRoutes");
const scheduleRoutes = require("./Routes/scheduleRoutes");
const payrollRoutes = require("./Routes/payrollRoutes");
const scheduleService = require("./services/scheduleService");

// Optional route handlers (may be empty files)
let authRoutes, userRoutes;
try {
  authRoutes = require("./Routes/authRoutes");
} catch (e) {
  // Route file doesn't exist or is empty
}
try {
  userRoutes = require("./Routes/userRoutes");
} catch (e) {
  // Route file doesn't exist or is empty
}

// Import services for backward compatibility routes
const driverService = require("./services/driverService");
const routeService = require("./services/routeService");
const vehicleService = require("./services/vehicleService");

// Import multer for file uploads (for backward compatibility)
const multer = require("multer");
const path = require("path");
const upload = multer({
  dest: path.join(__dirname, "uploads"),
});

// Test database connection (non-blocking)
pool
  .connect()
  .then((client) => {
    logger.info("Database connected successfully");
    client.release();
  })
  .catch((err) => {
    logger.error("Database connection error:", {
      error: err.message,
      stack: err.stack,
    });
    logger.warn("Server will continue to run, but database features may not work");
  });

// Initialize Express application
const app = express();

// ==================== Middleware ====================
app.use(cors());

// JSON parser - skip multipart/form-data requests (handled by multer)
app.use((req, res, next) => {
  const contentType = req.get('content-type') || '';
  // Skip JSON parsing for multipart/form-data
  if (contentType.includes('multipart/form-data')) {
    return next();
  }
  // Apply JSON parser for other content types
  express.json()(req, res, next);
});

// Handle JSON parsing errors gracefully
app.use((err, req, res, next) => {
  // Check if this is a JSON parsing error
  const isJsonError = err instanceof SyntaxError && 
                      (err.status === 400 || err.message.includes('JSON')) &&
                      (err.message.includes('JSON') || err.message.includes('Unexpected token'));
  
  if (isJsonError) {
    // Return a proper error for invalid JSON
    return res.status(400).json({
      success: false,
      message: "Invalid JSON in request body",
      error: err.message,
    });
  }
  // Pass other errors to the next error handler
  next(err);
});

// URL encoded parser - skip multipart/form-data
app.use((req, res, next) => {
  const contentType = req.get('content-type') || '';
  // Skip URL encoded parsing for multipart/form-data
  if (contentType.includes('multipart/form-data')) {
    return next();
  }
  // Apply URL encoded parser for other content types
  express.urlencoded({ extended: true })(req, res, next);
});

// Note: sanitizeBody is applied per-route, not globally, to avoid conflicts with multipart/form-data

// ==================== API Routes (New Structure) ====================
// Organized route handlers
app.use("/api/drivers", driverRoutes);
app.use("/api/routes", routeRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/payroll", payrollRoutes);

// Auth and user routes (if they exist and have content)
if (authRoutes && typeof authRoutes === "function") {
  app.use("/auth", authRoutes);
}
if (userRoutes && typeof userRoutes === "function") {
  app.use("/api/users", userRoutes);
}

// ==================== Backward Compatibility Routes ====================
// These routes maintain compatibility with existing frontend/API consumers

/**
 * @route   GET /driveslist
 * @desc    Get all drivers (backward compatibility)
 * @access  Public
 */
app.get("/driveslist", async (req, res) => {
  try {
    const drivers = await driverService.getAllDrivers();
    res.json(drivers);
  } catch (error) {
    logger.error("Error fetching driveslist:", {
      error: error.message,
      stack: error.stack,
    });
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * @route   GET /routeslist
 * @desc    Get all routes (backward compatibility)
 * @access  Public
 */
app.get("/routeslist", async (req, res) => {
  try {
    const routes = await routeService.getAllRoutes();
    res.json(routes);
  } catch (error) {
    logger.error("Error fetching routeslist:", {
      error: error.message,
      stack: error.stack,
    });
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * @route   GET /payrolllist
 * @desc    Get all payroll records (backward compatibility)
 * @access  Public
 */
app.get("/payrolllist", async (req, res) => {
  try {
    const payrolls = await require("./services/payrollService").getAllPayrolls();
    res.json({
      success: true,
      data: payrolls,
      count: payrolls.length,
    });
  } catch (error) {
    logger.error("Error fetching payroll list:", {
      error: error.message,
      stack: error.stack,
    });
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

/**
 * @route   GET /routes
 * @desc    Get all routes (backward compatibility - without /api prefix)
 * @access  Public
 */
app.get("/routes", async (req, res) => {
  try {
    const routes = await routeService.getAllRoutes();
    res.json({
      success: true,
      data: routes,
      count: routes.length,
    });
  } catch (error) {
    logger.error("Error fetching routes:", {
      error: error.message,
      stack: error.stack,
    });
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// Test endpoint to verify routes API is working
app.get("/test-routes-api", (req, res) => {
  res.json({
    message: "Routes API is accessible",
    endpoints: {
      "GET /api/routes": "Get all routes",
      "GET /api/routes/:id": "Get single route",
      "GET /api/routes/locations": "Get available locations",
      "POST /api/routes": "Create new route",
      "POST /addroute": "Create route (backward compatible)",
      "GET /routeslist": "Get all routes (backward compatible)"
    }
  });
});

/**
 * @route   GET /locations
 * @desc    Get all available locations for origin and destination
 * @access  Public
 */
app.get("/locations", async (req, res) => {
  try {
    const locations = await routeService.getAvailableLocations();
    res.json({
      success: true,
      data: locations,
      count: locations.length,
    });
  } catch (error) {
    logger.error("Error fetching locations:", {
      error: error.message,
      stack: error.stack,
    });
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});




// New structured API endpoint for schedule list (backward compatible path)
/**
 * @route   GET /schedulelist
 * @desc    Get all schedules (alias of /api/schedules)
 * @access  Public
 */
app.get("/scheduleslist", async (req, res) => {
  try {
    const schedules = await require("./services/scheduleService").getAllSchedules();
    res.json({
      success: true,
      data: schedules,
      count: schedules.length,
    });
  } catch (error) {
    logger.error("Error fetching schedule list:", {
      error: error.message,
      stack: error.stack,
    });
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

app.post("/logistics", async (req, res) => {
  try {
    const {
      driver_name,
      driver_id,
      truck_name,
      truck_number,
      from_city,
      to_city,
      fromdate,
      todate
    } = req.body;

    const query = `
      INSERT INTO logistics
      (driver_name, driver_id, truck_name, truck_number, from_city, to_city, fromdate, todate)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *;
    `;

    const values = [
      driver_name,
      driver_id,
      truck_name,
      truck_number,
      from_city,
      to_city,
      fromdate,
      todate
    ];

    const result = await pool.query(query, values);
    res.status(201).json({
      success: true,
      message: "Route added successfully",
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});


/**
 * @route   GET /vehicles
 * @desc    Get first vehicle (backward compatibility)
 * @access  Public
 */
app.get("/vehicles", async (req, res) => {
  try {
    const vehicle = await vehicleService.getFirstVehicle();
    if (vehicle) {
      res.json(vehicle);
    } else {
      res.status(404).json({ error: "No vehicles found" });
    }
  } catch (error) {
    logger.error("Error fetching vehicles:", {
      error: error.message,
      stack: error.stack,
    });
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * @route   POST /adddriver
 * @desc    Add a new driver (backward compatibility)
 * @access  Public
 * @note    Accepts multipart/form-data with optional files: driverLicense, medicalCertificate
 */
app.post(
  "/adddriver",
  upload.fields([
    { name: "driverLicense", maxCount: 1 },
    { name: "driver_license_file", maxCount: 1 },
    { name: "medicalCertificate", maxCount: 1 },
    { name: "medical_file", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const body = req.body || {}; // Ensure body exists

      // Normalize field names (support both camelCase and snake_case)
      const driverData = {
        name: body.addname || body.name,
        driver_id: body.driverId || body.driver_id,
        phone: body.phone,
        address: body.address,
        license_number: body.licenseNumber || body.license_number,
        status: body.status || "active",
        driver_license_file:
          req.files?.driverLicense?.[0]?.filename ||
          req.files?.driver_license_file?.[0]?.filename ||
          null,
        medical_file:
          req.files?.medicalCertificate?.[0]?.filename ||
          req.files?.medical_file?.[0]?.filename ||
          null,
      };

      const driver = await driverService.addDriver(driverData);

      res.status(201).json({
        success: true,
        message: "Driver added successfully",
        driver: driver,
      });
    } catch (error) {
      logger.error("POST /adddriver ERROR:", {
        error: error.message,
        stack: error.stack,
        body: req.body,
      });

      // Handle unique constraint violations
      if (error.code === "23505") {
        return res.status(409).json({
          success: false,
          message: "Driver with this ID or license number already exists",
        });
      }

      res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  }
);

/**
 * @route   POST /routes
 * @desc    Create a new route (backward compatibility - without /api prefix)
 * @access  Public
 */
app.post("/routes", async (req, res) => {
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

    const route = await routeService.createRoute(routeData);

    res.status(201).json({
      success: true,
      message: "Route created successfully",
      data: route,
    });
  } catch (error) {
    logger.error("POST /routes ERROR:", {
      error: error.message,
      stack: error.stack,
      body: req.body,
    });

    // Handle unique constraint violations
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Route with these locations already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

/**
 * @route   POST /addroute
 * @desc    Add a new route with start and end locations (backward compatibility)
 * @access  Public
 */
app.post("/addroute", async (req, res) => {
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

    const route = await routeService.createRoute(routeData);

    res.status(201).json({
      success: true,
      message: "Route added successfully",
      data: route,
    });
  } catch (error) {
    logger.error("POST /addroute ERROR:", {
      error: error.message,
      stack: error.stack,
      body: req.body,
    });

    // Handle unique constraint violations
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Route with these locations already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

/**
 * @route   POST /addschedule
 * @desc    Add a new schedule (backward compatibility)
 * @access  Public
 */
app.post("/addschedule", async (req, res) => {
  try {
    const body = req.body || {};

    // Log the incoming request for debugging
    logger.info("POST /addschedule request received", {
      body: body,
      contentType: req.get('content-type'),
    });

    if (!body.route_id) {
      return res.status(400).json({
        success: false,
        message: "route_id is required",
        received_data: Object.keys(body),
      });
    }

    // Handle route_id - schedules table expects INTEGER
    // Convert route_id to integer (routes table might use UUID, but schedules needs integer)
    let routeId = body.route_id;
    if (typeof routeId === 'string') {
      // Try to parse as integer first
      const parsedInt = parseInt(routeId);
      if (!isNaN(parsedInt)) {
        routeId = parsedInt;
      } else {
        // It's a string like "R1" or UUID - need to look it up
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (uuidRegex.test(routeId)) {
          // It's a UUID - try to find route and get integer ID
          try {
            const routeResult = await pool.query(
              "SELECT id, route_number FROM routes WHERE id::text = $1 LIMIT 1",
              [routeId]
            );
            if (routeResult.rows.length > 0) {
              const route = routeResult.rows[0];
              // If routes table has route_number (integer), use it; otherwise use hash
              if (route.route_number && typeof route.route_number === 'number') {
                routeId = route.route_number;
              } else {
                // Use hash-based conversion for UUID to integer
                const hash = routeId.split('-').join('');
                routeId = parseInt(hash.substring(0, 15), 16) % 2147483647;
                logger.warn("Using hash-based integer ID for route", { originalUUID: routeId, convertedID: routeId });
              }
            } else {
              return res.status(400).json({
                success: false,
                message: `Route with UUID "${routeId}" not found. Please provide a valid integer route_id.`,
              });
            }
          } catch (lookupError) {
            return res.status(400).json({
              success: false,
              message: `Invalid route_id: "${routeId}". Please provide a valid integer route_id.`,
            });
          }
        } else {
          // It's a string like "R1" or route name - try to find route
          try {
            const routeResult = await pool.query(
              "SELECT id, route_number, route_name, route_code FROM routes WHERE route_name = $1 OR route_code = $1 OR route_number::text = $1 LIMIT 1",
              [routeId]
            );
            if (routeResult.rows.length > 0) {
              const route = routeResult.rows[0];
              if (route.route_number && typeof route.route_number === 'number') {
                routeId = route.route_number;
              } else {
                return res.status(400).json({
                  success: false,
                  message: `Route "${routeId}" found but no integer ID available. Please use integer route_id.`,
                });
              }
            } else {
              return res.status(400).json({
                success: false,
                message: `Route "${routeId}" not found. Please provide a valid integer route_id.`,
              });
            }
          } catch (lookupError) {
            return res.status(400).json({
              success: false,
              message: `Invalid route_id: "${routeId}". Please provide a valid integer route_id.`,
            });
          }
        }
      }
    }
    
    // Ensure routeId is an integer
    if (typeof routeId !== 'number' || isNaN(routeId)) {
      return res.status(400).json({
        success: false,
        message: `route_id must be a valid integer, got: ${JSON.stringify(body.route_id)}`,
      });
    }

    // Handle driver_id - schedules table expects INTEGER
    // Convert UUID driver IDs to integers by looking up in drivers table
    let driverId = body.driver_id;
    if (driverId) {
      if (typeof driverId === 'string') {
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (uuidRegex.test(driverId)) {
          // It's a UUID - look up in drivers table
          // Since schedules table needs integer driver_id but drivers table uses UUID,
          // we need to find a way to map UUID to integer
          try {
            // Try to get driver and check for integer fields
            const driverResult = await pool.query(
              "SELECT *, ROW_NUMBER() OVER (ORDER BY created_at) as row_num FROM drivers WHERE id::text = $1 LIMIT 1",
              [driverId]
            );
            if (driverResult.rows.length > 0) {
              const driver = driverResult.rows[0];
              // Check for integer fields in order of preference
              if (driver.driver_number && typeof driver.driver_number === 'number') {
                driverId = driver.driver_number;
              } else if (driver.driver_id && typeof driver.driver_id === 'number') {
                driverId = driver.driver_id;
              } else if (driver.row_num && typeof driver.row_num === 'number') {
                // Use row number as integer ID (not ideal but works as fallback)
                driverId = driver.row_num;
              } else {
                // Try to get a sequential integer based on driver creation order
                try {
                  const seqResult = await pool.query(
                    `SELECT COUNT(*)::integer + 1 as seq_id FROM drivers WHERE created_at < (SELECT created_at FROM drivers WHERE id::text = $1)`,
                    [driverId]
                  );
                  if (seqResult.rows.length > 0 && seqResult.rows[0].seq_id) {
                    driverId = parseInt(seqResult.rows[0].seq_id);
                  } else {
                    // Last resort: use a hash of UUID converted to integer (not ideal but works)
                    // Convert UUID to a consistent integer using hash
                    const hash = driverId.split('-').join('');
                    const intHash = parseInt(hash.substring(0, 15), 16) % 2147483647; // Max integer
                    driverId = intHash;
                    logger.warn("Using hash-based integer ID for driver", { originalUUID: driverId, convertedID: intHash });
                  }
                } catch (seqError) {
                  // Last resort: use a hash of UUID converted to integer
                  const hash = driverId.split('-').join('');
                  const intHash = parseInt(hash.substring(0, 15), 16) % 2147483647;
                  driverId = intHash;
                  logger.warn("Using hash-based integer ID for driver (fallback)", { originalUUID: driverId, convertedID: intHash, error: seqError.message });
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
              message: `Invalid driver_id: "${driverId}". Please provide a valid integer driver_id. Error: ${lookupError.message}`,
            });
          }
        } else if (!isNaN(parseInt(driverId))) {
          // It's a numeric string, convert to integer
          driverId = parseInt(driverId);
        } else {
          // It's a string like driver_id field value - look it up
          try {
            const driverResult = await pool.query(
              "SELECT * FROM drivers WHERE driver_id = $1 LIMIT 1",
              [driverId]
            );
            if (driverResult.rows.length > 0) {
              const driver = driverResult.rows[0];
              // Try to find integer field
              if (driver.driver_number && typeof driver.driver_number === 'number') {
                driverId = driver.driver_number;
              } else if (typeof driver.driver_id === 'number') {
                driverId = driver.driver_id;
              } else {
                return res.status(400).json({
                  success: false,
                  message: `Driver "${body.driver_id}" found but no integer ID available for schedules table.`,
                });
              }
            } else {
              return res.status(400).json({
                success: false,
                message: `Driver with id "${driverId}" not found`,
              });
            }
          } catch (lookupError) {
            return res.status(400).json({
              success: false,
              message: `Invalid driver_id: "${driverId}"`,
            });
          }
        }
      }
      // Ensure driverId is an integer or null
      if (driverId !== null && (typeof driverId !== 'number' || isNaN(driverId))) {
        return res.status(400).json({
          success: false,
          message: `Invalid driver_id: must be a number, got ${typeof driverId === 'string' ? driverId : JSON.stringify(driverId)}`,
        });
      }
    } else {
      driverId = null;
    }

    // Handle truck_id - could be integer or UUID
    let truckId = body.truck_id;
    if (truckId) {
      if (typeof truckId === 'string') {
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (uuidRegex.test(truckId)) {
          // It's a UUID, use it directly (truck table might use UUID)
          truckId = truckId;
        } else if (!isNaN(parseInt(truckId))) {
          truckId = parseInt(truckId);
        } else {
          return res.status(400).json({
            success: false,
            message: `Invalid truck_id: "${truckId}". Must be a number or UUID.`,
          });
        }
      }
    } else {
      truckId = null;
    }

    const scheduleData = {
      route_id: routeId,
      driver_id: driverId,
      truck_id: truckId,
      schedule_date: body.schedule_date || null,
      status: body.status || "Pending",
    };

    // Validate status value
    if (scheduleData.status && !["Pending", "Published"].includes(scheduleData.status)) {
      return res.status(400).json({
        success: false,
        message: "status must be either 'Pending' or 'Published'",
      });
    }

    const schedule = await scheduleService.createSchedule(scheduleData);

    res.status(201).json({
      success: true,
      message: "Schedule added successfully",
      data: schedule,
    });
  } catch (error) {
    logger.error("POST /addschedule ERROR:", {
      error: error.message,
      errorCode: error.code,
      stack: error.stack,
      body: req.body,
    });

    // Handle specific PostgreSQL errors
    if (error.code === "23503") {
      // Foreign key violation
      const detail = error.detail || error.message;
      let message = "Foreign key constraint violation: ";
      
      if (detail.includes("route_id")) {
        message = "route_id does not exist in routes table";
      } else if (detail.includes("driver_id")) {
        message = "driver_id does not exist in drivers table";
      } else if (detail.includes("truck_id")) {
        message = "truck_id does not exist in vehicles/trucks table";
      } else {
        message = detail;
      }
      
      return res.status(400).json({
        success: false,
        message: message,
        error: error.message,
      });
    }

    if (error.code === "23505") {
      // Unique constraint violation
      return res.status(409).json({
        success: false,
        message: "Schedule with these details already exists",
        error: error.message,
      });
    }

    if (error.code === "23502") {
      // Not null violation
      return res.status(400).json({
        success: false,
        message: "Required field is missing",
        error: error.message,
      });
    }

    if (error.code === "22P02" || error.message.includes("invalid input syntax")) {
      // Invalid input syntax (type mismatch)
      let message = "Invalid data type for one or more fields. ";
      if (error.message.includes("route_id")) {
        message = "route_id must be a valid integer or UUID";
      } else if (error.message.includes("driver_id")) {
        message = "driver_id must be a valid integer or UUID";
      } else if (error.message.includes("truck_id")) {
        message = "truck_id must be a valid integer or UUID";
      } else {
        message = error.message;
      }
      return res.status(400).json({
        success: false,
        message: message,
        error: error.message,
        received_data: {
          route_id: body.route_id,
          driver_id: body.driver_id,
          truck_id: body.truck_id,
        },
      });
    }

    // Generic error - return more details for debugging
    const statusCode = error.status || 500;
    res.status(statusCode).json({
      success: false,
      message: error.message || "Internal server error",
      error: error.message,
      errorCode: error.code,
      received_data: {
        route_id: body.route_id,
        driver_id: body.driver_id,
        truck_id: body.truck_id,
        schedule_date: body.schedule_date,
        status: body.status,
      },
    });
  }
});

/**
 * @route   POST /addschedules
 * @desc    Add a new schedule (backward compatibility - plural form)
 * @access  Public
 */
app.post("/addschedules", async (req, res) => {
  try {
    const body = req.body || {};

    if (!body.route_id) {
      return res.status(400).json({
        success: false,
        message: "route_id is required",
      });
    }

    // Handle route_id - could be integer or string that needs lookup
    let routeId = body.route_id;
    if (typeof routeId === 'string' && isNaN(parseInt(routeId))) {
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (uuidRegex.test(routeId)) {
        routeId = routeId;
      } else {
        try {
          const routeResult = await pool.query(
            "SELECT id FROM routes WHERE route_name = $1 OR route_code = $1 OR id::text = $1 LIMIT 1",
            [routeId]
          );
          if (routeResult.rows.length > 0) {
            routeId = routeResult.rows[0].id;
          } else {
            return res.status(400).json({
              success: false,
              message: `Route "${routeId}" not found. Please provide a valid route_id (integer or UUID).`,
            });
          }
        } catch (lookupError) {
          return res.status(400).json({
            success: false,
            message: `Invalid route_id: "${routeId}". Please provide a valid route_id (integer or UUID).`,
          });
        }
      }
    } else if (typeof routeId === 'string') {
      routeId = parseInt(routeId);
      if (isNaN(routeId)) {
        return res.status(400).json({
          success: false,
          message: "route_id must be a valid number or UUID",
        });
      }
    }

    // Handle driver_id - convert UUID to integer if needed
    let driverId = body.driver_id;
    if (driverId) {
      if (typeof driverId === 'string') {
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (uuidRegex.test(driverId)) {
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
                try {
                  const seqResult = await pool.query(
                    `SELECT COUNT(*)::integer + 1 as seq_id FROM drivers WHERE created_at < (SELECT created_at FROM drivers WHERE id::text = $1)`,
                    [driverId]
                  );
                  if (seqResult.rows.length > 0 && seqResult.rows[0].seq_id) {
                    driverId = parseInt(seqResult.rows[0].seq_id);
                  } else {
                    const hash = driverId.split('-').join('');
                    const intHash = parseInt(hash.substring(0, 15), 16) % 2147483647;
                    driverId = intHash;
                    logger.warn("Using hash-based integer ID for driver", { originalUUID: driverId, convertedID: intHash });
                  }
                } catch (seqError) {
                  const hash = driverId.split('-').join('');
                  const intHash = parseInt(hash.substring(0, 15), 16) % 2147483647;
                  driverId = intHash;
                  logger.warn("Using hash-based integer ID for driver (fallback)", { originalUUID: driverId, convertedID: intHash, error: seqError.message });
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
              message: `Invalid driver_id: "${driverId}". Please provide a valid integer driver_id. Error: ${lookupError.message}`,
            });
          }
        } else if (!isNaN(parseInt(driverId))) {
          driverId = parseInt(driverId);
        } else {
          try {
            const driverResult = await pool.query(
              "SELECT * FROM drivers WHERE driver_id = $1 LIMIT 1",
              [driverId]
            );
            if (driverResult.rows.length > 0) {
              const driver = driverResult.rows[0];
              if (driver.driver_number && typeof driver.driver_number === 'number') {
                driverId = driver.driver_number;
              } else if (typeof driver.driver_id === 'number') {
                driverId = driver.driver_id;
              } else {
                return res.status(400).json({
                  success: false,
                  message: `Driver "${body.driver_id}" found but no integer ID available for schedules table.`,
                });
              }
            } else {
              return res.status(400).json({
                success: false,
                message: `Driver with id "${driverId}" not found`,
              });
            }
          } catch (lookupError) {
            return res.status(400).json({
              success: false,
              message: `Invalid driver_id: "${driverId}"`,
            });
          }
        }
      }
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
                try {
                  const seqResult = await pool.query(
                    `SELECT COUNT(*)::integer + 1 as seq_id FROM truck WHERE created_at < (SELECT created_at FROM truck WHERE id::text = $1)`,
                    [truckId]
                  );
                  if (seqResult.rows.length > 0 && seqResult.rows[0].seq_id) {
                    truckId = parseInt(seqResult.rows[0].seq_id);
                  } else {
                    const hash = truckId.split('-').join('');
                    const intHash = parseInt(hash.substring(0, 15), 16) % 2147483647;
                    truckId = intHash;
                  }
                } catch (seqError) {
                  const hash = truckId.split('-').join('');
                  const intHash = parseInt(hash.substring(0, 15), 16) % 2147483647;
                  truckId = intHash;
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
        } else {
          return res.status(400).json({
            success: false,
            message: `Invalid truck_id: "${truckId}". Must be a valid integer or UUID.`,
          });
        }
      }
      if (truckId !== null && (typeof truckId !== 'number' || isNaN(truckId))) {
        return res.status(400).json({
          success: false,
          message: "truck_id must be a valid integer or null",
        });
      }
    } else {
      truckId = null;
    }

    const scheduleData = {
      route_id: routeId,
      driver_id: driverId,
      truck_id: truckId,
      schedule_date: body.schedule_date || null,
      status: body.status || "Pending",
    };

    if (scheduleData.status && !["Pending", "Published"].includes(scheduleData.status)) {
      return res.status(400).json({
        success: false,
        message: "status must be either 'Pending' or 'Published'",
      });
    }

    const schedule = await scheduleService.createSchedule(scheduleData);

    res.status(201).json({
      success: true,
      message: "Schedule added successfully",
      data: schedule,
    });
  } catch (error) {
    logger.error("POST /addschedules ERROR:", {
      error: error.message,
      errorCode: error.code,
      stack: error.stack,
      body: req.body,
    });

    if (error.code === "23503") {
      const detail = error.detail || error.message;
      let message = "Foreign key constraint violation: ";
      if (detail.includes("route_id")) {
        message = "route_id does not exist in routes table";
      } else if (detail.includes("driver_id")) {
        message = "driver_id does not exist in drivers table";
      } else if (detail.includes("truck_id")) {
        message = "truck_id does not exist in vehicles/trucks table";
      } else {
        message = detail;
      }
      return res.status(400).json({
        success: false,
        message: message,
        error: error.message,
      });
    }

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Schedule with these details already exists",
        error: error.message,
      });
    }

    if (error.code === "22P02" || error.message.includes("invalid input syntax")) {
      let message = "Invalid data type for one or more fields. ";
      if (error.message.includes("route_id")) {
        message = "route_id must be a valid integer or UUID";
      } else if (error.message.includes("driver_id")) {
        message = "driver_id must be a valid integer or UUID";
      } else if (error.message.includes("truck_id")) {
        message = "truck_id must be a valid integer or UUID";
      } else {
        message = error.message;
      }
      return res.status(400).json({
        success: false,
        message: message,
        error: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
      errorCode: error.code,
    });
  }
});

// ==================== Health Check ====================
/**
 * @route   GET /health
 * @desc    Health check endpoint
 * @access  Public
 */
app.get("/health", async (req, res) => {
  try {
    // Test database connection
    await pool.query("SELECT 1");
    res.json({
      status: "healthy",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      status: "unhealthy",
      database: "disconnected",
      timestamp: new Date().toISOString(),
    });
  }
});

// ==================== Error Handling ====================
// 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    path: req.path,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  logger.error("Unhandled error:", {
    error: err.message,
    stack: err.stack,
    path: req.path,
  });

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
});

// ==================== Start Server ====================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || "development"}`);
  logger.info(`API Routes available at: http://localhost:${PORT}/api`);
});
