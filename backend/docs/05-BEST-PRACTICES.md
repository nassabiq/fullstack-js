# Best Practices

## Table of Contents

1. [Dependency Injection](#1-dependency-injection)
2. [Error Handling](#2-error-handling)
3. [Validation](#3-validation)
4. [Logging](#4-logging)
5. [Security](#5-security)
6. [Database](#6-database)
7. [Configuration](#7-configuration)
8. [Testing](#8-testing)
9. [API Design](#9-api-design)
10. [Health Checks](#10-health-checks)

---

## 1. Dependency Injection

- Use constructor injection for testability
- Create a DI container or use a simple factory pattern
- Avoid singleton patterns for testability

```typescript
// Example DI container
const pool = new Pool({ connectionString: config.DATABASE_URL });
const userRepository = new UserRepository(pool);
const signUp = new SignUp(userRepository);
const authController = new AuthController(signUp);
```

---

## 2. Error Handling

- Use custom error classes extending base Error
- Global error handler middleware
- Never expose internal errors to client
- Include error codes for client reference

```typescript
// Error response format
{
  "error": {
    "code": "USER_NOT_FOUND",
    "message": "User not found",
    "statusCode": 404
  }
}
```

---

## 3. Validation

- Validate at boundary (middleware) with Zod
- Re-validate in use case for safety
- Use DTOs to transform and validate data
- Don't trust client data - always validate

---

## 4. Logging

- Use structured logging (JSON with pino)
- Log levels: error, warn, info, debug, trace
- Include request ID for traceability
- Never log sensitive data (passwords, tokens, API keys)
- Add correlation IDs across services

```typescript
// Structured logging
logger.info({
  msg: 'Request processed',
  requestId: req.id,
  method: req.method,
  path: req.path,
  duration: Date.now() - req.startTime,
});
```

---

## 5. Security

- Helmet for security headers
- CORS configuration (whitelist domains)
- Rate limiting (prevent abuse)
- Input sanitization
- HTTPS in production
- CSRF protection
- Content Security Policy (CSP)

```typescript
// Security headers with Helmet
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
    },
  },
}));
```

---

## 6. Database

- Use connection pooling (pg pool)
- Parameterized queries (prevent SQL injection)
- Use migrations for schema changes
- Use transactions for multi-step operations
- Implement proper connection cleanup

```typescript
// Transaction example
const client = await pool.connect();
try {
  await client.query('BEGIN');
  await client.query('INSERT INTO ...');
  await client.query('COMMIT');
} catch (e) {
  await client.query('ROLLBACK');
  throw e;
} finally {
  client.release();
}
```

---

## 7. Configuration

- Never commit secrets to git
- Use environment variables
- Validate config at startup (fail fast)
- Different configs for dev/staging/prod
- Use .env.example for documentation

```bash
# .env.example (without secrets)
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/db
```

---

## 8. Testing Strategy

- Unit tests for use cases and domain (no external dependencies)
- Integration tests for repositories (real DB or test containers)
- E2E tests for critical flows
- Use test doubles (mocks) for external services

```typescript
// Unit test example
describe('SignUp', () => {
  it('should throw error if email already exists', async () => {
    const mockRepo = {
      findByEmail: jest.fn().mockResolvedValue({ id: '1' }),
    };
    const signUp = new SignUp(mockRepo);
    
    await expect(signUp.execute({
      email: 'test@test.com',
      password: 'password',
      name: 'Test',
    })).rejects.toThrow('Email already registered');
  });
});
```

---

## 9. API Design

- Use RESTful conventions
- Consistent response format
- Proper HTTP status codes
- Pagination for lists
- Versioning for APIs (/api/v1/)

| Status Code | Usage |
|------------|-------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 500 | Internal Server Error |

---

## 10. Health Checks

- Implement /health endpoint
- Check database connectivity
- Check external service connections (NATS, etc.)

```typescript
// Health check
app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'healthy', timestamp: new Date() });
  } catch (e) {
    res.status(503).json({ status: 'unhealthy' });
  }
});
```

---

## package.json Scripts

```json
{
  "scripts": {
    "dev": "nodemon src/index.ts",
    "start": "node src/index.js",
    "build": "tsc",
    "migrate": "node-pg-migrate",
    "migrate:up": "node-pg-migrate up",
    "migrate:down": "node-pg-migrate down",
    "lint": "eslint src --ext .ts",
    "format": "prettier --write \"src/**/*.ts\"",
    "test": "jest",
    "test:watch": "jest --watch"
  }
}
```

---

## Migration Example

```sql
-- migrations/001_initial_schema.sql

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
```
