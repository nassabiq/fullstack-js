# Testing Setup

## Table of Contents

1. [Dependencies](#1-dependencies)
2. [Configuration](#2-configuration)
3. [Test Structure](#3-test-structure)
4. [Running Tests](#4-running-tests)
5. [Examples](#5-examples)

---

## 1. Dependencies

```bash
npm install -D jest @types/jest ts-jest supertest @types/supertest
```

### Installed Packages

| Package | Purpose |
|---------|---------|
| `jest` | Test runner |
| `@types/jest` | TypeScript types for Jest |
| `ts-jest` | Run TypeScript tests |
| `supertest` | HTTP API testing |
| `@types/supertest` | TypeScript types for Supertest |

---

## 2. Configuration

### jest.config.js

```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/index.ts',
  ],
  coverageDirectory: 'coverage',
  verbose: true,
};
```

### tsconfig.json (Test Section)

```json
{
  "compilerOptions": {
    "types": ["jest", "node"],
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

---

## 3. Test Structure

```
tests/
├── unit/
│   ├── usecases/
│   │   ├── SignUp.test.ts
│   │   └── SignIn.test.ts
│   ├── repositories/
│   │   └── UserRepository.test.ts
│   ├── errors.test.ts
│   └── setup.ts
├── integration/
│   └── database.test.ts
└── e2e/
    └── auth.test.ts
```

---

## 4. Running Tests

### All Tests
```bash
npm test
```

### Watch Mode
```bash
npm run test:watch
```

### With Coverage
```bash
npm run test:coverage
```

### Specific Types
```bash
npm run test:unit      # Unit tests only
npm run test:integration  # Integration tests only
npm run test:e2e       # E2E tests only
```

---

## 5. Examples

### Unit Test (Errors)

```typescript
// tests/unit/errors.test.ts
import { AppError, NotFoundError, ValidationError } from '@/shared/errors/app-error';

describe('AppError', () => {
  it('should create error with default status code 500', () => {
    const error = new AppError('Internal error');
    expect(error.message).toBe('Internal error');
    expect(error.statusCode).toBe(500);
  });
});

describe('NotFoundError', () => {
  it('should create 404 error', () => {
    const error = new NotFoundError('User');
    expect(error.message).toBe('User not found');
    expect(error.statusCode).toBe(404);
  });
});
```

### Unit Test (Use Case)

```typescript
// tests/unit/usecases/SignUp.test.ts
import { SignUp } from '@/application/usecases/auth/SignUp';

describe('SignUp', () => {
  const mockRepo = {
    findByEmail: jest.fn(),
    create: jest.fn(),
  };

  it('should throw error if email already exists', async () => {
    mockRepo.findByEmail.mockResolvedValue({ id: '1' });
    
    const signUp = new SignUp(mockRepo);
    
    await expect(signUp.execute({
      email: 'test@test.com',
      password: 'password',
      name: 'Test',
    })).rejects.toThrow('Email already registered');
  });

  it('should create user if email is new', async () => {
    mockRepo.findByEmail.mockResolvedValue(null);
    mockRepo.create.mockResolvedValue({
      id: '1',
      email: 'test@test.com',
      name: 'Test',
    });
    
    const signUp = new SignUp(mockRepo);
    const result = await signUp.execute({
      email: 'test@test.com',
      password: 'password',
      name: 'Test',
    });
    
    expect(result.email).toBe('test@test.com');
  });
});
```

### Integration Test (Database)

```typescript
// tests/integration/database.test.ts
import { pool } from '@/infrastructure/database/connection';

describe('Database', () => {
  afterAll(() => pool.end());
  
  it('should connect and query', async () => {
    const result = await pool.query('SELECT 1 as test');
    expect(result.rows[0].test).toBe(1);
  });
  
  it('should handle transaction', async () => {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT 1');
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  });
});
```

### E2E Test (API)

```typescript
// tests/e2e/auth.test.ts
import request from 'supertest';
import { app } from '@/index';

describe('Auth API', () => {
  describe('POST /api/auth/signup', () => {
    it('should return 201 for valid data', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          email: 'test@test.com',
          password: 'password123',
          name: 'Test User',
        });
      
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
    });

    it('should return 400 for invalid email', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          email: 'invalid-email',
          password: 'password123',
          name: 'Test',
        });
      
      expect(response.status).toBe(400);
    });
  });

  describe('GET /health', () => {
    it('should return 200', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
    });
  });
});
```

---

## Mocking External Dependencies

### Mock Database Connection

```typescript
// tests/unit/setup.ts
jest.mock('@/infrastructure/database/connection', () => ({
  pool: {
    query: jest.fn(),
    connect: jest.fn(),
    end: jest.fn(),
  },
}));
```

### Mock Redis

```typescript
jest.mock('@/infrastructure/cache/RedisClient', () => ({
  connectRedis: jest.fn(),
  getRedis: jest.fn(() => ({
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  })),
}));
```

### Mock NATS

```typescript
jest.mock('@/infrastructure/nats/NatsClient', () => ({
  connectNATS: jest.fn(),
  getNATS: jest.fn(() => ({
    publish: jest.fn(),
    subscribe: jest.fn(),
  })),
}));
```

---

## Best Practices

1. **Test file naming** - Use `.test.ts` suffix
2. **Describe blocks** - Group related tests
3. **AAA Pattern** - Arrange, Act, Assert
4. **One assertion per test** - When possible
5. **Mock external dependencies** - Database, Redis, NATS
6. **Use descriptive test names** - `should return 201 when signup is successful`
7. **Test happy path AND edge cases** - Valid + invalid inputs
8. **Clean up after tests** - Close connections, clear mocks
