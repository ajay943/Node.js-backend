const pool = require("../config/db");
const logger = require("../config/logger");

/**
 * Payroll Service
 * Handles all database operations related to payroll
 */

/**
 * Get all payroll records from the database
 * Returns dummy data if table is empty or doesn't exist
 * @returns {Promise<Array>} Array of payroll records
 */
const getAllPayrolls = async () => {
  try {
    const query = "SELECT * FROM payroll ORDER BY created_at DESC";
    const result = await pool.query(query);
    
    // If no records found, return dummy data
    if (result.rows.length === 0) {
      logger.info("No payroll records found, returning dummy data");
      return getDummyPayrollData();
    }
    
    return result.rows;
  } catch (error) {
    // If table doesn't exist or query fails, return dummy data
    if (error.message.includes("does not exist") || error.message.includes("relation")) {
      logger.warn("Payroll table not found, returning dummy data", { error: error.message });
      return getDummyPayrollData();
    }
    
    logger.error("Error fetching all payrolls", {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Generate dummy payroll data for testing/demo
 * @returns {Array} Array of dummy payroll records
 */
const getDummyPayrollData = () => {
  const dummyDrivers = [
    "c874e3a9-f5d2-45d4-9e19-911566fdb661",
    "427eebb2-8eb9-4841-9f5d-0ad876a4af0d",
    "4bab15a3-56a8-4645-83c2-77a66709e39e",
    "34843b0b-9604-41ab-bb40-fd9f1977f233",
    "d7bc8724-706c-489b-b28c-3b2678940011"
  ];

  const months = ["January", "February", "March", "April", "May", "June", 
                  "July", "August", "September", "October", "November", "December"];
  const statuses = ["Pending", "Paid", "Processing"];
  
  const dummyData = [];
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();

  // Generate 10 dummy payroll records
  for (let i = 0; i < 10; i++) {
    const driverIndex = i % dummyDrivers.length;
    const monthIndex = (currentMonth - i + 12) % 12;
    const totalMiles = Math.floor(Math.random() * 2000) + 500; // 500-2500 miles
    const payRate = parseFloat((Math.random() * 3 + 1.5).toFixed(2)); // $1.50-$4.50 per mile
    const bonus = parseFloat((Math.random() * 500).toFixed(2)); // $0-$500
    const deductions = parseFloat((Math.random() * 200).toFixed(2)); // $0-$200
    const totalPay = parseFloat(((totalMiles * payRate) + bonus - deductions).toFixed(2));

    dummyData.push({
      payroll_id: `payroll-${i + 1}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      driver_id: dummyDrivers[driverIndex],
      total_miles: totalMiles,
      pay_rate: payRate.toString(),
      bonus: bonus.toString(),
      deductions: deductions.toString(),
      total_pay: totalPay.toString(),
      status: statuses[Math.floor(Math.random() * statuses.length)],
      pay_month: months[monthIndex],
      pay_year: currentYear,
      created_at: new Date(Date.now() - i * 7 * 24 * 60 * 60 * 1000).toISOString(), // Spread over weeks
    });
  }

  return dummyData;
};

/**
 * Get payroll by ID
 * @param {string} payrollId - The payroll's ID (UUID)
 * @returns {Promise<Object|null>} Payroll record or null if not found
 */
const getPayrollById = async (payrollId) => {
  try {
    const result = await pool.query(
      "SELECT * FROM payroll WHERE payroll_id = $1",
      [payrollId]
    );
    
    if (result.rows.length === 0) {
      // Try to find in dummy data
      const dummyData = getDummyPayrollData();
      const found = dummyData.find(p => p.payroll_id === payrollId);
      return found || null;
    }
    
    return result.rows[0];
  } catch (error) {
    if (error.message.includes("does not exist") || error.message.includes("relation")) {
      // If table doesn't exist, check dummy data
      const dummyData = getDummyPayrollData();
      const found = dummyData.find(p => p.payroll_id === payrollId);
      return found || null;
    }
    
    logger.error("Error fetching payroll by ID", {
      payrollId,
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Get payroll records by driver ID
 * @param {string} driverId - The driver's ID (UUID)
 * @returns {Promise<Array>} Array of payroll records for the driver
 */
const getPayrollByDriverId = async (driverId) => {
  try {
    const result = await pool.query(
      "SELECT * FROM payroll WHERE driver_id = $1 ORDER BY created_at DESC",
      [driverId]
    );
    
    // If no records found, return dummy data for this driver
    if (result.rows.length === 0) {
      logger.info("No payroll records found for driver, returning dummy data", { driverId });
      const dummyData = getDummyPayrollData();
      return dummyData.filter(p => p.driver_id === driverId);
    }
    
    return result.rows;
  } catch (error) {
    if (error.message.includes("does not exist") || error.message.includes("relation")) {
      // If table doesn't exist, return dummy data for this driver
      const dummyData = getDummyPayrollData();
      return dummyData.filter(p => p.driver_id === driverId);
    }
    
    logger.error("Error fetching payroll by driver ID", {
      driverId,
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Get payroll records by month and year
 * @param {string} month - Month (e.g., "January", "2025-01")
 * @param {number} year - Year (e.g., 2025)
 * @returns {Promise<Array>} Array of payroll records
 */
const getPayrollByMonthYear = async (month, year) => {
  try {
    const query = `
      SELECT * FROM payroll 
      WHERE pay_month = $1 AND pay_year = $2 
      ORDER BY created_at DESC
    `;
    const result = await pool.query(query, [month, year]);
    
    // If no records found, return dummy data for this month/year
    if (result.rows.length === 0) {
      logger.info("No payroll records found for month/year, returning dummy data", { month, year });
      const dummyData = getDummyPayrollData();
      return dummyData.filter(p => p.pay_month === month && p.pay_year === year);
    }
    
    return result.rows;
  } catch (error) {
    if (error.message.includes("does not exist") || error.message.includes("relation")) {
      // If table doesn't exist, return dummy data for this month/year
      const dummyData = getDummyPayrollData();
      return dummyData.filter(p => p.pay_month === month && p.pay_year === year);
    }
    
    logger.error("Error fetching payroll by month/year", {
      month,
      year,
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

module.exports = {
  getAllPayrolls,
  getPayrollById,
  getPayrollByDriverId,
  getPayrollByMonthYear,
};

