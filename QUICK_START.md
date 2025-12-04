# Quick Start Guide

Get up and running with the Truck Backend in minutes.

## Prerequisites

- Node.js v18 or higher
- PostgreSQL v15 or higher
- npm or yarn

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Create Environment File

Create a `.env` file in the root directory:

```env
PORT=5000
NODE_ENV=development

DB_USER=postgres
DB_HOST=localhost
DB_NAME=truck_db
DB_PASS=your_password
DB_PORT=5432
```

### 3. Set Up Database

```sql
-- Create database
CREATE DATABASE truck_db;

-- Create drivers table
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

-- Create routes table (adjust fields as needed)
CREATE TABLE routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create truck table (adjust fields as needed)
CREATE TABLE truck (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### 4. Start the Server

```bash
npm start
```

### 5. Test the Server

```bash
# Health check
curl http://localhost:5000/health

# Get all drivers
curl http://localhost:5000/api/drivers
```

## Common Tasks

### Add a Driver

```bash
curl -X POST http://localhost:5000/api/drivers \
  -F "name=John Doe" \
  -F "driverId=DRV001" \
  -F "phone=+1234567890" \
  -F "licenseNumber=DL123456" \
  -F "address=123 Main St"
```

### Get All Drivers

```bash
curl http://localhost:5000/api/drivers
```

### Get Driver by ID

```bash
curl http://localhost:5000/api/drivers/{uuid}
```

## Docker Quick Start

### Using Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## Troubleshooting

### Database Connection Error

- Check PostgreSQL is running
- Verify database credentials in `.env`
- Ensure database exists
- Check firewall/network settings

### Port Already in Use

Change `PORT` in `.env` file or kill the process using port 5000.

### Module Not Found

Run `npm install` to install dependencies.

## Next Steps

- Read [README.md](./README.md) for detailed documentation
- Check [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for API reference
- Review [ARCHITECTURE.md](./ARCHITECTURE.md) for architecture details

