# Technology Stack Documentation

## Project Overview
This is a **Truck Backend** application built with Node.js, providing RESTful API services for truck/employee management and tracking.

---

## Core Technologies

### **Runtime Environment**
- **Node.js** (v18)
  - JavaScript runtime environment
  - Used as the base platform for the backend server

### **Web Framework**
- **Express.js** (v5.1.0)
  - Fast, unopinionated web framework for Node.js
  - Handles HTTP requests, routing, and middleware
  - Main server framework

---

## Database Technologies

### **PostgreSQL** (v15)
- **Primary Database**: Relational database management system
- **Connection Library**: `pg` (v8.16.3) - PostgreSQL client for Node.js
- Used for structured data storage
- Connection configured via connection pooling (`pg.Pool`)

### **MongoDB** (via Mongoose)
- **ODM Library**: `mongoose` (v8.17.1)
- **MongoDB Driver**: `mongodb` (included with mongoose)
- Used for NoSQL/document-based data storage
- Note: Both PostgreSQL and MongoDB are included in dependencies, suggesting a hybrid database approach

---

## Authentication & Security

### **JSON Web Tokens (JWT)**
- **Library**: `jsonwebtoken` (v9.0.2)
- Used for secure token-based authentication
- Enables stateless authentication for API requests

### **Password Hashing**
- **Library**: `bcryptjs` (v3.0.2)
- Used for securely hashing passwords
- Provides password encryption before storage

---

## Middleware & Utilities

### **CORS (Cross-Origin Resource Sharing)**
- **Library**: `cors` (v2.8.5)
- Enables cross-origin requests from web browsers
- Configured to allow API access from different domains

### **File Upload**
- **Library**: `multer` (v2.0.2)
- Handles multipart/form-data for file uploads
- Used for processing file uploads (e.g., images, documents)

### **Environment Variables**
- **Library**: `dotenv` (v17.2.1)
- Manages environment configuration
- Loads variables from `.env` file for secure configuration

---

## Development Tools

### **Nodemon** (v3.1.10)
- Development dependency
- Automatically restarts the server on code changes
- Used in development mode for faster iteration

---

## Containerization & Deployment

### **Docker**
- **Base Image**: `node:18`
- Containerization platform for consistent deployment
- Defined in `Dockerfile`

### **Docker Compose** (v3.8)
- Orchestration tool for multi-container applications
- Manages:
  - **API Service**: Node.js application container
  - **Database Service**: PostgreSQL container (v15)
- Automates service dependencies and networking

---

## Project Structure

```
Truck_backend/
├── config/           # Configuration files (database, etc.)
├── controllers/      # Business logic handlers
├── middleware/       # Custom middleware (auth, upload)
├── models/           # Data models (User, Trackroutes)
├── Routes/           # API route definitions
├── utils/            # Utility functions (livetracking)
├── uploads/          # File upload storage directory
├── server.js         # Main application entry point
├── Dockerfile        # Docker container configuration
└── docker-compose.yml # Multi-container orchestration
```

---

## API Architecture

### **RESTful API Design**
- REST principles for API endpoints
- JSON-based request/response format
- Route-based organization (`/auth`, `/api`, etc.)

### **Middleware Stack**
1. **CORS** - Cross-origin handling
2. **Express JSON Parser** - Request body parsing
3. **Custom Middleware** - Authentication, file upload handling

---

## Environment Configuration

The application uses environment variables for configuration:
- `PORT` - Server port (default: 5000)
- `DB_USER` - Database username
- `DB_HOST` - Database host
- `DB_NAME` - Database name
- `DB_PASS` - Database password
- `DB_PORT` - Database port

---

## Key Features

1. **Dual Database Support**: PostgreSQL (SQL) and MongoDB (NoSQL)
2. **JWT Authentication**: Secure token-based authentication
3. **File Upload**: Multer-based file handling
4. **Dockerized**: Full containerization support
5. **Live Tracking**: Utility for real-time tracking functionality
6. **Route Tracking**: Trackroutes model for route management

---

## Development Workflow

1. **Local Development**: Uses `nodemon` for auto-reload
2. **Docker Development**: Uses Docker Compose for full stack
3. **Production**: Dockerized deployment ready

---

## Summary

This backend uses a **modern Node.js stack** with:
- **Express.js** for the web framework
- **PostgreSQL** for relational data
- **MongoDB/Mongoose** for document storage
- **JWT** for authentication
- **Docker** for containerization
- **RESTful API** architecture

The project is designed to be scalable, containerized, and follows modern backend development practices.

