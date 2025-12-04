# File Structure Overview

Complete documentation of all files in the Truck Backend project and their purposes.

## Root Directory Files

### `app.js`
**Purpose:** Main application entry point  
**Responsibilities:**
- Initialize Express application
- Configure middleware (CORS, JSON parser, body sanitization)
- Register route handlers
- Set up error handling
- Start HTTP server
- Database connection testing

**Key Features:**
- Backward compatibility routes (`/driveslist`, `/routeslist`, `/vehicles`, `/adddriver`)
- New organized API routes (`/api/drivers`, `/api/routes`, `/api/vehicles`)
- Health check endpoint (`/health`)
- Global error handler
- 404 handler

### `package.json`
**Purpose:** Node.js project configuration  
**Contains:**
- Project metadata
- Dependencies list
- Scripts (start, test)
- Node.js version requirements

### `package-lock.json`
**Purpose:** Lock file for exact dependency versions  
**Ensures:** Consistent dependency versions across environments

### `.env` (create this file)
**Purpose:** Environment variables configuration  
**Required Variables:**
- `PORT` - Server port
- `DB_USER`, `DB_HOST`, `DB_NAME`, `DB_PASS`, `DB_PORT` - Database credentials
- `NODE_ENV` - Environment (development/production)
- `LOG_LEVEL` - Logging level

**Optional Variables:**
- `DB_POOL_MAX`, `DB_POOL_MIN` - Connection pool settings
- `DB_POOL_IDLE_TIMEOUT`, `DB_POOL_CONNECTION_TIMEOUT` - Pool timeouts

### `Dockerfile`
**Purpose:** Docker container configuration  
**Contains:** Instructions for building the application Docker image

### `docker-compose.yml`
**Purpose:** Docker Compose configuration  
**Orchestrates:** Application and database containers

---

## Configuration Directory (`config/`)

### `config/db.js`
**Purpose:** Database connection pool configuration  
**Features:**
- PostgreSQL connection pool setup
- Configurable pool settings (min, max, timeouts)
- Pool event handlers (connect, acquire, remove, error)
- Graceful shutdown handling
- Connection testing

**Exports:** PostgreSQL connection pool instance

### `config/logger.js`
**Purpose:** Winston logger configuration  
**Features:**
- File logging (`logs/combined.log`, `logs/error.log`)
- Console logging (development mode)
- Log rotation (5MB max, 5 files)
- Multiple log levels (error, warn, info, debug)
- JSON and console formats

**Exports:** Winston logger instance

### `config/constants.js`
**Purpose:** Application-wide constants  
**Contains:**
- Database pool defaults
- Driver status options
- HTTP status codes
- Validation patterns (phone, driver ID, license)
- File upload limits

---

## Controllers Directory (`controllers/`)

### `controllers/driverController.js`
**Purpose:** HTTP request handlers for driver operations  
**Functions:**
- `getAllDrivers()` - GET `/api/drivers`
- `getDriverById()` - GET `/api/drivers/:id`
- `addDriver()` - POST `/api/drivers`
- `updateDriver()` - PUT `/api/drivers/:id`
- `deleteDriver()` - DELETE `/api/drivers/:id`

**Responsibilities:**
- Extract data from HTTP requests
- Normalize field names (camelCase ↔ snake_case)
- Call driver service methods
- Format HTTP responses
- Handle errors and status codes

### `controllers/routeController.js`
**Purpose:** HTTP request handlers for route operations  
**Functions:**
- `getAllRoutes()` - GET `/api/routes`
- `getRouteById()` - GET `/api/routes/:id`

### `controllers/vehicleController.js`
**Purpose:** HTTP request handlers for vehicle operations  
**Functions:**
- `getAllVehicles()` - GET `/api/vehicles`
- `getVehicleById()` - GET `/api/vehicles/:id`
- `getFirstVehicle()` - GET `/api/vehicles/first`

### `controllers/authController.js`
**Purpose:** Authentication request handlers  
**Status:** Currently empty (placeholder for future implementation)

### `controllers/userController.js`
**Purpose:** User management request handlers  
**Status:** Currently empty (placeholder for future implementation)

---

## Services Directory (`services/`)

### `services/driverService.js`
**Purpose:** Business logic for driver operations  
**Functions:**
- `getAllDrivers()` - Fetch all drivers from database
- `getDriverById(id)` - Fetch driver by UUID
- `getDriverByDriverId(driverId)` - Fetch driver by driver_id
- `addDriver(driverData)` - Insert new driver
- `updateDriver(id, updateData)` - Update existing driver
- `deleteDriver(id)` - Delete driver

**Responsibilities:**
- Database query execution
- Data transformation
- Error handling and logging
- Business rule validation

### `services/routeService.js`
**Purpose:** Business logic for route operations  
**Functions:**
- `getAllRoutes()` - Fetch all routes
- `getRouteById(id)` - Fetch route by ID

### `services/vehicleService.js`
**Purpose:** Business logic for vehicle operations  
**Functions:**
- `getAllVehicles()` - Fetch all vehicles
- `getVehicleById(id)` - Fetch vehicle by ID
- `getFirstVehicle()` - Fetch first vehicle (legacy support)

---

## Routes Directory (`Routes/`)

### `Routes/driverRoutes.js`
**Purpose:** Driver API route definitions  
**Routes:**
- `GET /` → `getAllDrivers`
- `GET /:id` → `getDriverById`
- `POST /` → `addDriver` (with file upload)
- `PUT /:id` → `updateDriver`
- `DELETE /:id` → `deleteDriver`

**Middleware:**
- File upload (multer)
- Body sanitization

### `Routes/routeRoutes.js`
**Purpose:** Route API route definitions  
**Routes:**
- `GET /` → `getAllRoutes`
- `GET /:id` → `getRouteById`

### `Routes/vehicleRoutes.js`
**Purpose:** Vehicle API route definitions  
**Routes:**
- `GET /` → `getAllVehicles`
- `GET /first` → `getFirstVehicle`
- `GET /:id` → `getVehicleById`

### `Routes/authRoutes.js`
**Purpose:** Authentication route definitions  
**Status:** Currently empty (placeholder)

### `Routes/userRoutes.js`
**Purpose:** User management route definitions  
**Status:** Currently empty (placeholder)

---

## Middleware Directory (`middleware/`)

### `middleware/validation.js`
**Purpose:** Input validation and sanitization middleware  
**Exports:**
- `validate(schema, source)` - Validation middleware factory
- `sanitizeBody` - Request body sanitization middleware
- `sanitizeString(str)` - String sanitization utility

**Features:**
- Schema-based validation
- Type checking
- Length validation
- Pattern/regex validation
- Enum validation
- Custom validation functions
- XSS protection

### `middleware/validationSchemas.js`
**Purpose:** Predefined validation schemas  
**Schemas:**
- `addDriverSchema` - Driver creation validation
- `addDriverSchemaFlexible` - Flexible driver schema (camelCase + snake_case)

**Patterns:**
- `phonePattern` - Phone number validation
- `driverIdPattern` - Driver ID validation
- `licenseNumberPattern` - License number validation

### `middleware/authMiddleware.js`
**Purpose:** Authentication middleware  
**Status:** Currently empty (placeholder for JWT authentication)

### `middleware/upload.js`
**Purpose:** File upload configuration  
**Status:** Currently empty (multer config can be moved here)

---

## Models Directory (`models/`)

### `models/User.js`
**Purpose:** User data model  
**Status:** Currently empty (placeholder for ORM model if needed)

### `models/Trackroutes.js`
**Purpose:** Route tracking data model  
**Status:** Currently empty (placeholder for ORM model if needed)

---

## Utils Directory (`utils/`)

### `utils/livetracking.js`
**Purpose:** Live tracking utility functions  
**Status:** Currently empty (placeholder for tracking logic)

---

## Generated Directories

### `uploads/`
**Purpose:** File upload storage directory  
**Contains:** Uploaded files (driver licenses, medical certificates)  
**Note:** Files are stored with unique generated filenames

### `logs/`
**Purpose:** Application log files  
**Files:**
- `combined.log` - All application logs
- `error.log` - Error logs only

**Note:** Logs are rotated automatically (5MB max, 5 files)

### `node_modules/`
**Purpose:** Node.js dependencies  
**Contains:** All npm packages listed in `package.json`  
**Note:** Generated by `npm install`, should not be committed to version control

---

## Documentation Files

### `README.md`
**Purpose:** Main project documentation  
**Contains:**
- Project overview
- Installation instructions
- Configuration guide
- Quick start guide
- Links to other documentation

### `API_DOCUMENTATION.md`
**Purpose:** Complete API reference  
**Contains:**
- All API endpoints
- Request/response formats
- Validation rules
- Error codes
- Usage examples

### `ARCHITECTURE.md`
**Purpose:** Architecture and design documentation  
**Contains:**
- Architecture overview
- Request flow diagrams
- Design patterns
- Best practices
- Code organization principles

### `TECHNOLOGY_STACK.md`
**Purpose:** Technology stack details  
**Contains:**
- List of all technologies used
- Version information
- Technology descriptions
- Use cases

### `FILE_STRUCTURE.md` (this file)
**Purpose:** Complete file structure documentation  
**Contains:**
- Description of every file
- Purpose and responsibilities
- Function listings

---

## File Relationships

### Request Flow Through Files

```
HTTP Request
  ↓
app.js (route matching)
  ↓
Routes/driverRoutes.js (route definition)
  ↓
middleware/validation.js (input validation)
  ↓
controllers/driverController.js (HTTP handling)
  ↓
services/driverService.js (business logic)
  ↓
config/db.js (database query)
  ↓
PostgreSQL Database
```

### Import Dependencies

```
app.js
  ├── config/db.js
  ├── config/logger.js
  ├── Routes/*.js
  ├── services/*.js
  └── middleware/validation.js

Routes/*.js
  ├── controllers/*.js
  └── middleware/*.js

controllers/*.js
  └── services/*.js

services/*.js
  ├── config/db.js
  └── config/logger.js
```

---

## File Size Guidelines

- **Controllers:** Keep focused, one controller per resource (~100-200 lines)
- **Services:** Business logic only, no HTTP concerns (~100-300 lines)
- **Routes:** Route definitions only (~50-100 lines)
- **Middleware:** Reusable, single-purpose functions (~50-200 lines)

---

## Adding New Files

### Adding a New Feature

1. **Service:** Create `services/newFeatureService.js`
2. **Controller:** Create `controllers/newFeatureController.js`
3. **Routes:** Create `Routes/newFeatureRoutes.js`
4. **Validation:** Add schema to `middleware/validationSchemas.js`
5. **Register:** Add route to `app.js`

### File Naming Conventions

- **JavaScript files:** camelCase (e.g., `driverController.js`)
- **Directories:** lowercase (e.g., `controllers/`, `services/`)
- **Constants:** UPPER_SNAKE_CASE (e.g., `DB_POOL_MAX`)

---

For more information:
- [README.md](./README.md) - Project overview and setup
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) - API reference
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Architecture details

