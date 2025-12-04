# API Documentation

Complete API reference for the Truck Backend application.

## Base URL

```
http://localhost:5000
```

## Authentication

Currently, most endpoints are public. Authentication middleware can be added as needed.

## Response Format

All responses follow a consistent format:

### Success Response
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": [ ... ]  // For validation errors
}
```

## Endpoints

### Health Check

#### Check Server Health
```http
GET /health
```

**Response:**
```json
{
  "status": "healthy",
  "database": "connected",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

## Driver Endpoints

### Get All Drivers

```http
GET /api/drivers
GET /driveslist  # Legacy endpoint
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "John Doe",
      "driver_id": "DRV001",
      "phone": "+1234567890",
      "address": "123 Main St",
      "license_number": "DL123456",
      "driver_license_file": "filename.jpg",
      "medical_file": "filename.pdf",
      "status": "active",
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "count": 1
}
```

### Get Driver by ID

```http
GET /api/drivers/:id
```

**Parameters:**
- `id` (path) - Driver UUID

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "John Doe",
    ...
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "message": "Driver not found"
}
```

### Add New Driver

```http
POST /api/drivers
POST /adddriver  # Legacy endpoint
```

**Content-Type:** `multipart/form-data`

**Request Body:**
- `name` (string, required) - Driver's full name (2-100 characters)
- `driverId` or `driver_id` (string, required) - Unique driver identifier (alphanumeric, dashes, underscores)
- `phone` (string, required) - Phone number (valid format)
- `address` (string, optional) - Driver's address (max 500 characters)
- `licenseNumber` or `license_number` (string, required) - License number (5-50 characters, alphanumeric with dashes)
- `status` (string, optional) - Driver status: `active`, `inactive`, `suspended` (default: `active`)
- `driverLicense` or `driver_license_file` (file, optional) - Driver license file
- `medicalCertificate` or `medical_file` (file, optional) - Medical certificate file

**Example using curl:**
```bash
curl -X POST http://localhost:5000/api/drivers \
  -F "name=John Doe" \
  -F "driverId=DRV001" \
  -F "phone=+1234567890" \
  -F "address=123 Main St" \
  -F "licenseNumber=DL123456" \
  -F "status=active" \
  -F "driverLicense=@license.jpg" \
  -F "medicalCertificate=@medical.pdf"
```

**Response (201):**
```json
{
  "success": true,
  "message": "Driver added successfully",
  "data": {
    "id": "uuid",
    "name": "John Doe",
    ...
  }
}
```

**Error Response (400) - Validation Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "phone",
      "message": "Phone number format is invalid"
    }
  ]
}
```

**Error Response (409) - Duplicate:**
```json
{
  "success": false,
  "message": "Driver with this ID or license number already exists"
}
```

### Update Driver

```http
PUT /api/drivers/:id
```

**Parameters:**
- `id` (path) - Driver UUID

**Request Body (JSON):**
```json
{
  "name": "John Doe Updated",
  "phone": "+1234567890",
  "address": "456 New St",
  "status": "inactive"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Driver updated successfully",
  "data": {
    "id": "uuid",
    "name": "John Doe Updated",
    ...
  }
}
```

### Delete Driver

```http
DELETE /api/drivers/:id
```

**Parameters:**
- `id` (path) - Driver UUID

**Response:**
```json
{
  "success": true,
  "message": "Driver deleted successfully"
}
```

---

## Route Endpoints

### Get All Routes

```http
GET /api/routes
GET /routeslist  # Legacy endpoint
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      ...
    }
  ],
  "count": 1
}
```

### Get Route by ID

```http
GET /api/routes/:id
```

**Parameters:**
- `id` (path) - Route UUID

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    ...
  }
}
```

---

## Vehicle Endpoints

### Get All Vehicles

```http
GET /api/vehicles
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      ...
    }
  ],
  "count": 1
}
```

### Get Vehicle by ID

```http
GET /api/vehicles/:id
```

**Parameters:**
- `id` (path) - Vehicle UUID

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    ...
  }
}
```

### Get First Vehicle (Legacy)

```http
GET /api/vehicles/first
GET /vehicles  # Legacy endpoint
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    ...
  }
}
```

---

## Error Codes

| Status Code | Description |
|------------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request (validation error) |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict (duplicate resource) |
| 500 | Internal Server Error |
| 503 | Service Unavailable |

## Validation Rules

### Driver Fields

- **name**: Required, 2-100 characters
- **driverId/driver_id**: Required, 1-50 characters, alphanumeric with dashes/underscores
- **phone**: Required, valid phone number format
- **address**: Optional, max 500 characters
- **licenseNumber/license_number**: Required, 5-50 characters, alphanumeric with dashes
- **status**: Optional, must be one of: `active`, `inactive`, `suspended`

### Phone Number Format

Accepts various formats:
- `+1234567890`
- `(123) 456-7890`
- `123-456-7890`
- `123.456.7890`
- `1234567890`

### File Uploads

- Supported file types: Images (JPEG, PNG) and PDFs
- Files are stored in the `uploads/` directory
- Filenames are automatically generated
- Maximum file size: 5MB (configurable)

## Rate Limiting

Currently not implemented. Can be added using middleware like `express-rate-limit`.

## CORS

CORS is enabled for all origins. Configure in `app.js` for production.

## Examples

### JavaScript (Fetch API)

```javascript
// Get all drivers
const response = await fetch('http://localhost:5000/api/drivers');
const data = await response.json();

// Add new driver
const formData = new FormData();
formData.append('name', 'John Doe');
formData.append('driverId', 'DRV001');
formData.append('phone', '+1234567890');
formData.append('licenseNumber', 'DL123456');

const response = await fetch('http://localhost:5000/api/drivers', {
  method: 'POST',
  body: formData
});
const data = await response.json();
```

### cURL

```bash
# Get all drivers
curl http://localhost:5000/api/drivers

# Add driver
curl -X POST http://localhost:5000/api/drivers \
  -F "name=John Doe" \
  -F "driverId=DRV001" \
  -F "phone=+1234567890" \
  -F "licenseNumber=DL123456"

# Get driver by ID
curl http://localhost:5000/api/drivers/{uuid}

# Update driver
curl -X PUT http://localhost:5000/api/drivers/{uuid} \
  -H "Content-Type: application/json" \
  -d '{"name": "John Updated", "status": "inactive"}'

# Delete driver
curl -X DELETE http://localhost:5000/api/drivers/{uuid}
```

---

For architecture details, see [ARCHITECTURE.md](./ARCHITECTURE.md)

