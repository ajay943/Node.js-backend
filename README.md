# Truck Backend API

A robust Node.js backend application for truck/vehicle management, driver management, and route tracking. Built with Express.js, PostgreSQL, and modern architectural patterns.

## 📋 Table of Contents

- [Features](#features)
- [Project Structure](#project-structure)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [API Documentation](#api-documentation)
- [Architecture](#architecture)
- [Database Schema](#database-schema)
- [Development](#development)
- [Deployment](#deployment)

## ✨ Features

- **Driver Management**: Add, update, delete, and retrieve driver information
- **Route Management**: Track and manage delivery routes
- **Vehicle Management**: Manage truck/vehicle information
- **File Upload**: Support for driver license and medical certificate uploads
- **Input Validation**: Comprehensive validation middleware for all endpoints
- **Database Connection Pooling**: Optimized database connections with configurable pool settings
- **Structured Logging**: Winston-based logging with file and console outputs
- **Error Handling**: Centralized error handling with proper HTTP status codes
- **Code Organization**: Clean separation of concerns (Routes → Controllers → Services → Database)

## 📁 Project Structure

```
Truck_backend/
├── app.js                      # Main application entry point
├── package.json                # Dependencies and scripts
├── .env                        # Environment variables (create this)
│
├── config/                     # Configuration files
│   ├── db.js                  # Database connection pool configuration
│   ├── logger.js              # Winston logger configuration
│   └── constants.js           # Application constants
│
├── controllers/                # Request handlers (HTTP layer)
│   ├── driverController.js    # Driver-related endpoints
│   ├── routeController.js     # Route-related endpoints
│   ├── vehicleController.js   # Vehicle-related endpoints
│   ├── authController.js      # Authentication endpoints
│   └── userController.js      # User management endpoints
│
├── services/                   # Business logic layer
│   ├── driverService.js       # Driver business logic
│   ├── routeService.js        # Route business logic
│   └── vehicleService.js      # Vehicle business logic
│
├── Routes/                     # API route definitions
│   ├── driverRoutes.js        # Driver API routes
│   ├── routeRoutes.js         # Route API routes
│   ├── vehicleRoutes.js       # Vehicle API routes
│   ├── authRoutes.js          # Authentication routes
│   └── userRoutes.js          # User routes
│
├── middleware/                 # Custom middleware
│   ├── validation.js          # Input validation middleware
│   ├── validationSchemas.js  # Validation schemas
│   ├── authMiddleware.js     # Authentication middleware
│   └── upload.js             # File upload configuration
│
├── models/                     # Data models (if using ORM)
│   ├── User.js
│   └── Trackroutes.js
│
├── utils/                      # Utility functions
│   └── livetracking.js        # Live tracking utilities
│
├── uploads/                    # File upload storage
├── logs/                       # Application logs
│   ├── combined.log
│   └── error.log
│
├── Dockerfile                  # Docker container configuration
├── docker-compose.yml          # Docker Compose configuration
├── TECHNOLOGY_STACK.md         # Technology stack details
└── README.md                   # This file
```

## 🛠 Technology Stack

### Core Technologies
- **Node.js** (v18+) - JavaScript runtime
- **Express.js** (v5.1.0) - Web framework
- **PostgreSQL** - Relational database
- **pg** (v8.16.3) - PostgreSQL client with connection pooling

### Key Libraries
- **Winston** (v3.18.3) - Logging
- **Multer** (v2.0.2) - File upload handling
- **CORS** (v2.8.5) - Cross-origin resource sharing
- **dotenv** (v17.2.1) - Environment variable management
- **bcryptjs** (v3.0.2) - Password hashing
- **jsonwebtoken** (v9.0.2) - JWT authentication

### Development Tools
- **Nodemon** (v3.1.10) - Auto-reload during development

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v15 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Truck_backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment file**
   Create a `.env` file in the root directory:
   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # Database Configuration
   DB_USER=your_db_user
   DB_HOST=localhost
   DB_NAME=your_db_name
   DB_PASS=your_db_password
   DB_PORT=5432

   # Database Pool Configuration (Optional)
   DB_POOL_MAX=20
   DB_POOL_MIN=2
   DB_POOL_IDLE_TIMEOUT=30000
   DB_POOL_CONNECTION_TIMEOUT=2000
   DB_STATEMENT_TIMEOUT=30000

   # Logging
   LOG_LEVEL=info
   ```

4. **Set up the database**
   - Create a PostgreSQL database
   - Run your database migrations/schema setup
   - Ensure the database user has proper permissions

5. **Start the server**
   ```bash
   # Development mode (with auto-reload)
   npm start

   # Or using node directly
   node app.js
   ```

6. **Verify the server is running**
   ```bash
   curl http://localhost:5000/health
   ```

## ⚙️ Configuration

### Database Connection Pool

The application uses PostgreSQL connection pooling for optimal performance. Configuration can be adjusted via environment variables:

- `DB_POOL_MAX`: Maximum number of clients in the pool (default: 20)
- `DB_POOL_MIN`: Minimum number of clients in the pool (default: 2)
- `DB_POOL_IDLE_TIMEOUT`: How long a client can sit idle before being closed (default: 30000ms)
- `DB_POOL_CONNECTION_TIMEOUT`: How long to wait for a connection (default: 2000ms)
- `DB_STATEMENT_TIMEOUT`: Maximum query execution time (default: 30000ms)

### Logging

Logs are written to:
- `logs/combined.log` - All logs
- `logs/error.log` - Error logs only

Log level can be configured via `LOG_LEVEL` environment variable (default: `info`).

## 📚 API Documentation

### Base URL
```
http://localhost:5000
```

### Endpoints

#### Health Check
- **GET** `/health` - Check server and database status

#### Drivers (New API Structure)
- **GET** `/api/drivers` - Get all drivers
- **GET** `/api/drivers/:id` - Get driver by ID
- **POST** `/api/drivers` - Add new driver (with file upload support)
- **PUT** `/api/drivers/:id` - Update driver
- **DELETE** `/api/drivers/:id` - Delete driver

#### Routes (New API Structure)
- **GET** `/api/routes` - Get all routes
- **GET** `/api/routes/:id` - Get route by ID

#### Vehicles (New API Structure)
- **GET** `/api/vehicles` - Get all vehicles
- **GET** `/api/vehicles/:id` - Get vehicle by ID
- **GET** `/api/vehicles/first` - Get first vehicle

#### Backward Compatibility Endpoints
- **GET** `/driveslist` - Get all drivers (legacy endpoint)
- **GET** `/routeslist` - Get all routes (legacy endpoint)
- **GET** `/vehicles` - Get first vehicle (legacy endpoint)
- **POST** `/adddriver` - Add new driver (legacy endpoint)

For detailed API documentation, see [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

## 🏗 Architecture

### Layered Architecture

The application follows a clean layered architecture:

```
┌─────────────────────────────────────┐
│         Routes Layer                 │  ← HTTP routing
│    (Route definitions)               │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│      Controllers Layer               │  ← Request handling
│   (HTTP request/response logic)      │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│        Services Layer                │  ← Business logic
│   (Database operations, validation)  │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│      Database Layer                  │  ← Data persistence
│   (PostgreSQL with connection pool)  │
└─────────────────────────────────────┘
```

### Request Flow

1. **Route** → Matches HTTP request to route handler
2. **Middleware** → Validates input, authenticates, sanitizes data
3. **Controller** → Handles HTTP-specific logic, calls service
4. **Service** → Contains business logic, database operations
5. **Database** → Executes queries via connection pool
6. **Response** → Returns formatted JSON response

For detailed architecture documentation, see [ARCHITECTURE.md](./ARCHITECTURE.md)

## 🗄 Database Schema

### Drivers Table
```sql
CREATE TABLE drivers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  driver_id VARCHAR(50) UNIQUE NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address VARCHAR(500),
  license_number VARCHAR(50) NOT NULL,
  driver_license_file VARCHAR(255),
  medical_file VARCHAR(255),
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Routes Table
```sql
CREATE TABLE routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Add your route fields here
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Truck/Vehicles Table
```sql
CREATE TABLE truck (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Add your vehicle fields here
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## 💻 Development

### Running in Development Mode

```bash
npm start
```

This uses `nodemon` to automatically restart the server on file changes.

### Code Structure Guidelines

1. **Routes** (`Routes/`): Define API endpoints and HTTP methods
2. **Controllers** (`controllers/`): Handle HTTP requests/responses, call services
3. **Services** (`services/`): Contain business logic and database operations
4. **Middleware** (`middleware/`): Reusable middleware functions (validation, auth, etc.)
5. **Config** (`config/`): Configuration files (database, logger, constants)

### Adding New Features

1. Create service function in appropriate `services/` file
2. Create controller function in appropriate `controllers/` file
3. Add route in appropriate `Routes/` file
4. Add validation schema in `middleware/validationSchemas.js` if needed
5. Update API documentation

## 🐳 Deployment

### Docker Deployment

1. **Build the Docker image**
   ```bash
   docker build -t truck-backend .
   ```

2. **Run with Docker Compose**
   ```bash
   docker-compose up -d
   ```

3. **View logs**
   ```bash
   docker-compose logs -f
   ```

### Environment Variables for Production

Ensure all environment variables are set in your production environment:
- Database credentials
- Port configuration
- Log level
- Pool settings

## 📝 License

[Add your license information here]

## 🤝 Contributing

[Add contribution guidelines here]

## 📞 Support

[Add support/contact information here]

---

For more detailed information, see:
- [API Documentation](./API_DOCUMENTATION.md)
- [Architecture Guide](./ARCHITECTURE.md)
- [Technology Stack](./TECHNOLOGY_STACK.md)

