const { Pool } = require("pg");
require("dotenv").config();
const logger = require("./logger");

/**
 * Database connection pool configuration
 * 
 * Pool settings:
 * - max: Maximum number of clients in the pool (default: 10)
 * - min: Minimum number of clients in the pool (default: 2)
 * - idleTimeoutMillis: How long a client can sit idle before being closed (default: 30000ms)
 * - connectionTimeoutMillis: How long to wait for a connection (default: 2000ms)
 */
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASS,
  port: process.env.DB_PORT || 5432,
  // Connection pool settings
  max: parseInt(process.env.DB_POOL_MAX) || 20, // Maximum number of clients in the pool
  min: parseInt(process.env.DB_POOL_MIN) || 2,  // Minimum number of clients in the pool
  idleTimeoutMillis: parseInt(process.env.DB_POOL_IDLE_TIMEOUT) || 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: parseInt(process.env.DB_POOL_CONNECTION_TIMEOUT) || 2000, // Return an error after 2 seconds if connection could not be established
  // Statement timeout (optional - prevents queries from running too long)
  statement_timeout: parseInt(process.env.DB_STATEMENT_TIMEOUT) || 30000, // 30 seconds
});

// Handle pool errors
pool.on("error", (err, client) => {
  logger.error("Unexpected error on idle database client", {
    error: err.message,
    stack: err.stack,
  });
});

// Handle pool connection events
pool.on("connect", (client) => {
  logger.debug("New database client connected to pool");
});

pool.on("acquire", (client) => {
  logger.debug("Client acquired from pool");
});

pool.on("remove", (client) => {
  logger.debug("Client removed from pool");
});

/**
 * Gracefully shutdown the pool
 * Call this when shutting down the application
 */
const closePool = async () => {
  try {
    await pool.end();
    logger.info("Database pool closed successfully");
  } catch (error) {
    logger.error("Error closing database pool", {
      error: error.message,
      stack: error.stack,
    });
  }
};

// Handle process termination
process.on("SIGINT", async () => {
  logger.info("SIGINT received, closing database pool...");
  await closePool();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  logger.info("SIGTERM received, closing database pool...");
  await closePool();
  process.exit(0);
});

module.exports = pool;
