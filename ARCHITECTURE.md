# Architecture Documentation

This document describes the architecture, design patterns, and code organization of the Truck Backend application.

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Layered Architecture](#layered-architecture)
- [Request Flow](#request-flow)
- [Database Connection Pooling](#database-connection-pooling)
- [Validation System](#validation-system)
- [Error Handling](#error-handling)
- [ID Conversion and Data Transformation](#id-conversion-and-data-transformation)
- [Logging System](#logging-system)
- [File Upload System](#file-upload-system)
- [Code Organization](#code-organization)

## Architecture Overview

The Truck Backend application is a RESTful API built with **Express.js** and **PostgreSQL**, following a **layered architecture** pattern with clear separation of concerns. The system manages trucking operations including drivers, vehicles, routes, schedules, and payroll.

### System Architecture

```
┌─────────────────────────────────────────┐
│           HTTP Layer                     │
│  (Express.js - Routes & Middleware)      │
│  - RESTful API Routes (/api/*)          │
│  - Backward Compatible Routes           │
│  - CORS, JSON Parsing, Validation       │
└──────────────┬───────────────────────────┘
               │
┌──────────────▼───────────────────────────┐
│         Controllers Layer                 │
│    (Request/Response Handling)            │
│  - Input Normalization                    │
│  - ID Conversion (UUID ↔ Integer)         │
│  - Error Formatting                      │
└──────────────┬───────────────────────────┘
               │
┌──────────────▼───────────────────────────┐
│          Services Layer                  │
│      (Business Logic)                    │
│  - Database Operations                    │
│  - Data Transformation                   │
│  - Dummy Data Fallback                   │
└──────────────┬───────────────────────────┘
               │
┌──────────────▼───────────────────────────┐
│        Database Layer                    │
│  (PostgreSQL with Connection Pool)       │
│  - Connection Pooling                    │
│  - Transaction Management                │
│  - Query Execution                       │
└──────────────────────────────────────────┘
```

### Core Modules

The application is organized into the following functional modules:

1. **Drivers Module** (`/api/drivers`)
   - Driver management (CRUD operations)
   - File upload support for driver documents
   - Driver listing and search

2. **Routes Module** (`/api/routes`)
   - Route creation with origin/destination
   - Location management (5 predefined cities + database locations)
   - Route listing and filtering
   - Auto-generation of route names and codes

3. **Vehicles Module** (`/api/vehicles`)
   - Vehicle/truck management
   - Vehicle assignment to routes
   - Vehicle status tracking

4. **Schedules Module** (`/api/schedules`)
   - Schedule creation and management
   - Links routes, drivers, and vehicles
   - Status management (Pending/Published)
   - **UUID to Integer ID conversion** for foreign keys

5. **Payroll Module** (`/api/payroll`)
   - Payroll record management
   - Driver-specific payroll queries
   - Month/year filtering
   - **Dummy data fallback** when database is empty

6. **Authentication Module** (`/auth`)
   - User authentication
   - Session management

7. **Users Module** (`/api/users`)
   - User management
   - Role-based access control

### API Structure

The application supports **dual routing structure** for backward compatibility:

#### New RESTful API Routes (`/api/*`)
- `/api/drivers` - Driver endpoints
- `/api/routes` - Route endpoints
- `/api/vehicles` - Vehicle endpoints
- `/api/schedules` - Schedule endpoints
- `/api/payroll` - Payroll endpoints
- `/api/users` - User endpoints

#### Backward Compatible Routes
- `/driveslist` - Get all drivers
- `/routeslist` - Get all routes
- `/routes` - Get/create routes
- `/locations` - Get available locations
- `/schedulelist` - Get all schedules
- `/addschedule` / `/addschedules` - Create schedule(s)
- `/addroute` - Create route
- `/payrolllist` - Get all payroll records
- `/vehicles` - Get all vehicles

### Key Features

1. **ID Type Conversion**
   - Handles UUID to Integer conversion for `schedules` table foreign keys
   - Supports multiple input formats (integer, string, UUID)
   - Automatic lookup by name/code when needed
   - Hash-based fallback conversion for UUIDs

2. **Error Handling**
   - PostgreSQL-specific error codes (23503, 23505, 23502, 22P02)
   - Detailed error messages for foreign key violations
   - Validation error formatting
   - Global error handler with logging

3. **Data Fallback**
   - Payroll module returns dummy data when database is empty
   - Prevents empty responses for demo/testing
   - Graceful degradation on table errors

4. **Location Management**
   - Predefined locations: Hyderabad, Bangalore, Pune, Mumbai, Delhi
   - Dynamic location extraction from routes table
   - Combined unique sorted list of all locations

5. **File Upload**
   - Multer-based file upload system
   - Secure file naming (unique hashes)
   - Support for multiple file types
   - Stored in `uploads/` directory

### Database Schema Relationships

```
drivers (UUID id)
  ↓
  ├── schedules (INTEGER driver_id) [converted]
  └── payroll (UUID driver_id)

routes (INTEGER id)
  ↓
  └── schedules (INTEGER route_id)

vehicles/trucks (UUID id)
  ↓
  └── schedules (INTEGER truck_id) [converted]
```

**Note:** The `schedules` table uses INTEGER foreign keys, requiring conversion from UUID-based tables (`drivers`, `vehicles`).

## Layered Architecture

### 1. Routes Layer (`Routes/`)

**Purpose:** Define API endpoints and HTTP methods

**Responsibilities:**
- Route definition and HTTP method mapping
- Middleware application (validation, authentication, file upload)
- Route parameter extraction

**Example:**
```javascript
// Routes/driverRoutes.js
router.post(
  "/",
  upload.fields([...]),
  sanitizeBody,
  driverController.addDriver
);
```

**Files:**
- `driverRoutes.js` - Driver endpoints
- `routeRoutes.js` - Route endpoints
- `vehicleRoutes.js` - Vehicle endpoints
- `scheduleRoutes.js` - Schedule endpoints
- `payrollRoutes.js` - Payroll endpoints
- `authRoutes.js` - Authentication endpoints
- `userRoutes.js` - User endpoints

### 2. Controllers Layer (`controllers/`)

**Purpose:** Handle HTTP-specific logic and request/response formatting

**Responsibilities:**
- Extract data from HTTP request
- Call appropriate service methods
- Format HTTP responses
- Handle HTTP status codes
- Error handling and logging

**Example:**
```javascript
// controllers/driverController.js
const addDriver = async (req, res) => {
  try {
    const driverData = normalizeRequestData(req);
    const driver = await driverService.addDriver(driverData);
    res.status(201).json({ success: true, data: driver });
  } catch (error) {
    handleError(res, error);
  }
};
```

**Files:**
- `driverController.js` - Driver request handlers
- `routeController.js` - Route request handlers
- `vehicleController.js` - Vehicle request handlers
- `scheduleController.js` - Schedule request handlers (with UUID to Integer conversion)
- `payrollController.js` - Payroll request handlers
- `authController.js` - Authentication handlers
- `userController.js` - User handlers

### 3. Services Layer (`services/`)

**Purpose:** Contain business logic and database operations

**Responsibilities:**
- Business logic implementation
- Database query execution
- Data transformation
- Transaction management
- Business rule validation

**Example:**
```javascript
// services/driverService.js
const addDriver = async (driverData) => {
  const query = `INSERT INTO drivers (...) VALUES (...) RETURNING *`;
  const result = await pool.query(query, params);
  return result.rows[0];
};
```

**Files:**
- `driverService.js` - Driver business logic
- `routeService.js` - Route business logic (with location management)
- `vehicleService.js` - Vehicle business logic
- `scheduleService.js` - Schedule business logic
- `payrollService.js` - Payroll business logic (with dummy data fallback)

### 4. Database Layer (`config/db.js`)

**Purpose:** Manage database connections and queries

**Responsibilities:**
- Connection pool management
- Query execution
- Connection lifecycle management
- Error handling

**Configuration:**
- Connection pooling with configurable limits
- Automatic connection retry
- Graceful shutdown handling

## Request Flow

### Complete Request Lifecycle

```
1. HTTP Request
   ↓
2. Express Middleware Stack
   - CORS
   - JSON Parser
   - URL Encoded Parser
   - Body Sanitization
   ↓
3. Route Matching
   - Matches URL pattern
   - Extracts route parameters
   ↓
4. Route-Specific Middleware
   - File Upload (if needed)
   - Input Validation
   - Authentication (if needed)
   ↓
5. Controller Function
   - Extracts request data
   - Normalizes input
   - Calls service layer
   ↓
6. Service Function
   - Validates business rules
   - Executes database queries
   - Transforms data
   ↓
7. Database Query
   - Connection from pool
   - Query execution
   - Result return
   ↓
8. Response Formation
   - Service returns data
   - Controller formats response
   - HTTP response sent
```

### Example: Adding a Driver

```
POST /api/drivers
  ↓
1. Express middleware (CORS, JSON parser, sanitizeBody)
  ↓
2. Route matches: driverRoutes.js → POST "/"
  ↓
3. File upload middleware (multer)
  ↓
4. Controller: driverController.addDriver()
  ↓
5. Normalize request data (camelCase ↔ snake_case)
  ↓
6. Service: driverService.addDriver()
  ↓
7. Database: INSERT query via connection pool
  ↓
8. Response: 201 Created with driver data
```

## Database Connection Pooling

### Configuration

The application uses PostgreSQL connection pooling for optimal performance:

```javascript
// config/db.js
const pool = new Pool({
  max: 20,              // Maximum connections
  min: 2,               // Minimum connections
  idleTimeoutMillis: 30000,  // Close idle connections after 30s
  connectionTimeoutMillis: 2000,  // Wait 2s for connection
  statement_timeout: 30000  // Query timeout
});
```

### Benefits

1. **Performance:** Reuses connections instead of creating new ones
2. **Resource Management:** Limits concurrent connections
3. **Automatic Cleanup:** Closes idle connections
4. **Error Recovery:** Handles connection failures gracefully

### Pool Lifecycle

```
Application Start
  ↓
Pool Created (min connections)
  ↓
Request Arrives
  ↓
Get Connection from Pool
  ↓
Execute Query
  ↓
Release Connection to Pool
  ↓
Connection Idle (if > min)
  ↓
Close after idleTimeoutMillis
```

## Validation System

### Validation Middleware

Located in `middleware/validation.js`, provides:

1. **Schema-based Validation**
   - Type checking
   - Required field validation
   - Length validation
   - Pattern matching
   - Enum validation
   - Custom validation functions

2. **Input Sanitization**
   - XSS protection
   - HTML tag removal
   - String trimming

### Validation Flow

```
Request Body
  ↓
Sanitize Body (remove XSS, trim)
  ↓
Validate Schema
  ↓
Check Required Fields
  ↓
Validate Types
  ↓
Validate Patterns/Formats
  ↓
Custom Validation
  ↓
Pass to Controller (if valid)
  OR
Return 400 Error (if invalid)
```

### Example Schema

```javascript
// middleware/validationSchemas.js
const addDriverSchema = {
  name: {
    type: "string",
    required: true,
    minLength: 2,
    maxLength: 100
  },
  phone: {
    type: "string",
    required: true,
    pattern: phonePattern
  }
};
```

## Error Handling

### Error Handling Strategy

1. **Service Layer:** Throws errors with context
2. **Controller Layer:** Catches errors, logs, formats HTTP response
3. **Global Handler:** Catches unhandled errors

### Error Types

- **Validation Errors (400):** Invalid input data
- **Not Found (404):** Resource doesn't exist
- **Conflict (409):** Duplicate resource
- **Server Errors (500):** Internal errors
- **Service Unavailable (503):** Database unavailable

### Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "errors": [  // For validation errors
    {
      "field": "phone",
      "message": "Phone number format is invalid"
    }
  ]
}
```

## ID Conversion and Data Transformation

### UUID to Integer Conversion

The `schedules` table uses INTEGER foreign keys, while related tables (`drivers`, `vehicles`) use UUID primary keys. The system automatically handles this conversion:

#### Conversion Flow

```
1. Input Received (UUID, string, or integer)
   ↓
2. Type Detection
   - UUID format check
   - Integer parsing
   - String lookup
   ↓
3. Database Lookup (if needed)
   - Query by UUID
   - Query by name/code
   - Extract integer ID
   ↓
4. Fallback Conversion
   - Hash-based integer generation
   - Logged for debugging
   ↓
5. Integer ID Ready for schedules table
```

#### Implementation

**Location:** `controllers/scheduleController.js`, `app.js` (POST `/addschedule`)

**Supported Input Formats:**
- Integer: `123` → `123`
- UUID: `"c874e3a9-f5d2-45d4-9e19-911566fdb661"` → Lookup → Integer
- String (route): `"R1"` or `"Route-001"` → Lookup by name/code → Integer

**Example:**
```javascript
// Driver ID conversion
if (typeof driverId === 'string' && isUUID(driverId)) {
  const driver = await pool.query(
    "SELECT driver_number FROM drivers WHERE id = $1",
    [driverId]
  );
  driverId = driver.rows[0].driver_number; // Integer
}
```

### Route Name/Code Auto-Generation

Routes can be created with just `start_location` and `end_location`. The system auto-generates:
- `route_name`: "Hyderabad → Pune"
- `route_code`: "HYD-PUN-001" (based on location abbreviations)

**Location:** `services/routeService.js`

### Dummy Data Fallback

The payroll module includes a fallback mechanism that returns predefined dummy data when:
- Database table is empty
- Table doesn't exist
- Query fails

**Benefits:**
- Prevents empty API responses
- Enables frontend development without database setup
- Provides realistic test data

**Location:** `services/payrollService.js` → `getDummyPayrollData()`

## Logging System

### Winston Logger Configuration

Located in `config/logger.js`:

- **File Logging:** `logs/combined.log` and `logs/error.log`
- **Console Logging:** Development mode only
- **Log Levels:** error, warn, info, debug
- **Log Rotation:** 5MB max file size, 5 files max

### Logging Levels

- **Error:** Application errors, exceptions
- **Warn:** Warning conditions
- **Info:** General information (server start, connections)
- **Debug:** Detailed debugging information

### Logging Best Practices

- Log errors with context (request path, user ID, etc.)
- Include stack traces for errors
- Log important business events
- Don't log sensitive information (passwords, tokens)

## File Upload System

### Multer Configuration

- **Storage:** Local filesystem (`uploads/` directory)
- **File Naming:** Automatic unique filenames
- **Field Names:** Supports both camelCase and snake_case

### Upload Flow

```
Multipart Request
  ↓
Multer Middleware
  ↓
File Validation (size, type)
  ↓
Save to uploads/ directory
  ↓
Store filename in database
  ↓
Controller receives filename
```

### File Handling

- Files stored with unique names
- Filenames saved in database
- Original filenames not preserved (security)
- Files can be retrieved by filename

## Code Organization

### Directory Structure

```
Truck_backend/
├── app.js                 # Application entry point
├── config/                # Configuration
│   ├── db.js             # Database pool
│   ├── logger.js         # Logger config
│   └── constants.js      # Constants
├── controllers/          # HTTP handlers
├── services/             # Business logic
├── Routes/               # Route definitions
├── middleware/           # Middleware functions
├── models/              # Data models
├── utils/               # Utilities
└── uploads/             # File storage
```

### Naming Conventions

- **Files:** camelCase (e.g., `driverController.js`)
- **Functions:** camelCase (e.g., `getAllDrivers`)
- **Constants:** UPPER_SNAKE_CASE (e.g., `DB_POOL_MAX`)
- **Routes:** kebab-case (e.g., `/api/drivers`)

### Code Principles

1. **Single Responsibility:** Each function/class has one purpose
2. **DRY (Don't Repeat Yourself):** Reusable functions and middleware
3. **Separation of Concerns:** Clear layer boundaries
4. **Error Handling:** Comprehensive error handling at each layer
5. **Logging:** Appropriate logging at each layer

## Best Practices

### Adding New Features

1. **Create Service Function**
   ```javascript
   // services/newService.js
   const createNew = async (data) => {
     // Business logic
   };
   ```

2. **Create Controller Function**
   ```javascript
   // controllers/newController.js
   const createNew = async (req, res) => {
     // HTTP handling
   };
   ```

3. **Add Route**
   ```javascript
   // Routes/newRoutes.js
   router.post("/", newController.createNew);
   ```

4. **Add Validation Schema** (if needed)
   ```javascript
   // middleware/validationSchemas.js
   const newSchema = { ... };
   ```

### Database Queries

- Always use parameterized queries (prevent SQL injection)
- Use connection pool (don't create new connections)
- Handle errors appropriately
- Log query errors

### Security

- Input validation on all user inputs
- Input sanitization to prevent XSS
- Parameterized queries to prevent SQL injection
- File upload validation
- Environment variables for sensitive data

---

For API usage, see [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
For setup instructions, see [README.md](./README.md)

