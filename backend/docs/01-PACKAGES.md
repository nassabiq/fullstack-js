# Recommended Packages

## Table of Contents

1. [Installed Packages](#1-installed-packages)
2. [Package Details](#2-package-details)

---

## 1. Installed Packages

### Core

| Package | Version | Purpose |
|---------|---------|---------|
| `express` | ^5.2.1 | Web framework |
| `better-auth` | ^1.5.6 | Authentication |
| `pg` | ^8.20.0 | PostgreSQL driver |
| `pg-hstore` | ^2.3.4 | PostgreSQL data types for Sequelize |
| `sequelize` | ^6.37.8 | ORM & migrations |
| `zod` | ^4.3.6 | Validation |
| `nats` | ^2.29.3 | Message broker |

### Environment & Config

| Package | Version | Purpose |
|---------|---------|---------|
| `dotenv` | ^17.3.1 | Environment variables |

### Logging

| Package | Version | Purpose |
|---------|---------|---------|
| `pino` | ^10.3.1 | Structured logging |
| `pino-pretty` | ^13.1.3 | Pretty print logs (dev) |
| `morgan` | ^1.10.1 | HTTP request logging |

### Security & Performance

| Package | Version | Purpose |
|---------|---------|---------|
| `helmet` | ^8.1.0 | Security headers |
| `cors` | ^2.8.6 | CORS handling |
| `compression` | ^1.8.1 | Response compression |
| `rate-limiter-flexible` | ^10.0.1 | Rate limiting |

### Utilities

| Package | Version | Purpose |
|---------|---------|---------|
| `lodash` | ^4.17.23 | Utility functions |
| `uuid` | ^13.0.0 | ID generation |

### Development Tools

| Package | Version | Purpose |
|---------|---------|---------|
| `typescript` | ^6.0.2 | Type safety |
| `nodemon` | ^3.1.14 | Auto-restart (dev) |
| `prettier` | ^3.8.1 | Code formatting (dev) |
| `eslint` | ^10.1.0 | Linting (dev) |

### TypeScript Types

| Package | Version | Purpose |
|---------|---------|---------|
| `@types/express` | ^5.0.6 | Express types |
| `@types/node` | ^25.5.0 | Node.js types |
| `@types/pg` | ^8.20.0 | PostgreSQL types |
| `@types/lodash` | ^4.17.24 | Lodash types |
| `@types/morgan` | ^1.9.10 | Morgan types |

---

## 2. Package Details

### ORM & Migration (Sequelize)

Sequelize sudah terinstall dengan `pg` dan `pg-hstore`. Ini adalah setup yang baik untuk:
- Database migrations
- ORM untuk query building
- Model definitions

### Authentication (better-auth)

better-auth sudah tersedia untuk implementasi authentication.

### Message Broker (NATS)

NATS sudah tersedia untuk komunikasi antar services/microservices.

### Validation (zod)

zod sudah tersedia untuk request validation di middleware.

### Security (helmet)

helmet sudah tersedia untuk security headers HTTP.

### Logging (pino + pino-pretty + morgan)

- `pino`: Structured JSON logging untuk production
- `pino-pretty`: Pretty print logs untuk development
- `morgan`: HTTP request logging

---

## Full package.json

```json
{
  "dependencies": {
    "@types/express": "^5.0.6",
    "@types/lodash": "^4.17.24",
    "@types/morgan": "^1.9.10",
    "@types/node": "^25.5.0",
    "@types/pg": "^8.20.0",
    "better-auth": "^1.5.6",
    "compression": "^1.8.1",
    "cors": "^2.8.6",
    "dotenv": "^17.3.1",
    "eslint": "^10.1.0",
    "express": "^5.2.1",
    "helmet": "^8.1.0",
    "lodash": "^4.17.23",
    "morgan": "^1.10.1",
    "nats": "^2.29.3",
    "pg": "^8.20.0",
    "pg-hstore": "^2.3.4",
    "pino": "^10.3.1",
    "pino-pretty": "^13.1.3",
    "prettier": "^3.8.1",
    "rate-limiter-flexible": "^10.0.1",
    "sequelize": "^6.37.8",
    "typescript": "^6.0.2",
    "uuid": "^13.0.0",
    "zod": "^4.3.6"
  },
  "devDependencies": {
    "nodemon": "^3.1.14"
  }
}
```

---

## All Recommended Packages Installed!
