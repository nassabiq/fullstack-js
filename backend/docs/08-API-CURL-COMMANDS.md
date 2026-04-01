# API Endpoints - Curl Commands

## Base URL
```
http://localhost:3000
```

---

## Authentication

### POST /api/auth/signup
```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

**Expected Response (201):**
```json
{
  "id": "uuid",
  "email": "test@example.com",
  "name": "Test User",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

### POST /api/auth/signup - Duplicate Email (409)
```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

**Expected Response (409):**
```json
{
  "error": {
    "message": "Email already registered",
    "code": "CONFLICT"
  }
}
```

### POST /api/auth/signup - Invalid Email (400)
```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "invalid-email",
    "password": "password123",
    "name": "Test"
  }'
```

**Expected Response (400):**
```json
{
  "error": {
    "message": "Invalid email format",
    "code": "VALIDATION_ERROR"
  }
}
```

### POST /api/auth/signup - Missing Fields (400)
```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
  }'
```

**Expected Response (400):**
```json
{
  "error": {
    "message": "Password must be at least 8 characters",
    "code": "VALIDATION_ERROR"
  }
}
```

---

## Users

### GET /api/users/:id
```bash
curl -X GET http://localhost:3000/api/users/123
```

**Expected Response (200):**
```json
{
  "id": "123",
  "email": "test@example.com",
  "name": "Test User",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### GET /api/users/:id - Not Found (404)
```bash
curl -X GET http://localhost:3000/api/users/nonexistent
```

**Expected Response (404):**
```json
{
  "error": {
    "message": "User not found",
    "code": "NOT_FOUND"
  }
}
```

---

## Health Check

### GET /health
```bash
curl -X GET http://localhost:3000/health
```

**Expected Response (200):**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "services": {
    "database": true
  }
}
```

---

## Test Script (bash)

```bash
#!/bin/bash

BASE_URL="http://localhost:3000"

echo "=== Testing Auth Signup ==="

echo "1. Signup with valid data:"
curl -s -X POST $BASE_URL/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123", "name": "Test User"}' | jq .

echo ""
echo "2. Signup with duplicate email:"
curl -s -X POST $BASE_URL/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123", "name": "Test User"}' | jq .

echo ""
echo "3. Signup with invalid email:"
curl -s -X POST $BASE_URL/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email": "invalid", "password": "password123", "name": "Test"}' | jq .

echo ""
echo "=== Testing User Get ==="

echo "4. Get user by ID:"
curl -s -X GET $BASE_URL/api/users/123 | jq .

echo ""
echo "5. Get user not found:"
curl -s -X GET $BASE_URL/api/users/notfound | jq .

echo ""
echo "=== Health Check ==="

echo "6. Health check:"
curl -s -X GET $BASE_URL/health | jq .
```
