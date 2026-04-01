# Infrastructure Setup Skeletons

## Table of Contents

1. [Environment Configuration](#1-environment-configuration)
   - [.env.example](#envexample)
2. [Database Connection](#2-database-connection)
3. [Redis Client](#3-redis-client)
4. [NATS Client](#4-nats-client)
5. [Better-Auth Setup](#5-better-auth-setup)
6. [Error Classes](#6-error-classes)
7. [Logger Setup](#7-logger-setup)
8. [Entry Point](#8-entry-point)

---

## 1. Environment Configuration

```typescript
// src/config/index.ts
import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  PORT: z.string().default('3000'),
  
  // Database
  DATABASE_URL: z.string(),
  DB_POOL_MAX: z.number().default(20),
  DB_IDLE_TIMEOUT: z.number().default(30000),
  DB_CONNECTION_TIMEOUT: z.number().default(2000),
  
  // JWT
  JWT_SECRET: z.string(),
  JWT_EXPIRES_IN: z.string().default('7d'),
  
  // NATS
  NATS_URL: z.string().default('localhost:4222'),
  
  // Redis
  REDIS_URL: z.string().default('localhost:6379'),
  
  // CORS
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  
  // Logging
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
});

export const config = envSchema.parse(process.env);

export type Config = z.infer<typeof envSchema>;
```

### .env.example

```bash
# Application
NODE_ENV=development
PORT=3000

# Database (PostgreSQL)
DATABASE_URL=postgresql://user:password@localhost:5432/mydb
DB_POOL_MAX=20
DB_IDLE_TIMEOUT=30000
DB_CONNECTION_TIMEOUT=2000

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# NATS
NATS_URL=nats://localhost:4222

# Redis
REDIS_URL=redis://localhost:6379

# CORS
CORS_ORIGIN=http://localhost:3000

# Logging
LOG_LEVEL=info
```

```typescript
// src/config/database.ts
import { Pool, PoolConfig } from 'pg';
import { config } from './index';

export const poolConfig: PoolConfig = {
  connectionString: config.DATABASE_URL,
  max: config.DB_POOL_MAX,
  idleTimeoutMillis: config.DB_IDLE_TIMEOUT,
  connectionTimeoutMillis: config.DB_CONNECTION_TIMEOUT,
};
```

---

## 2. Database Connection

```typescript
// src/infrastructure/database/connection.ts
import { Pool, PoolClient } from 'pg';
import { poolConfig } from '../../config/database';
import { logger } from '../../shared/utils/logger';

export const pool = new Pool(poolConfig);

pool.on('connect', () => {
  logger.debug('New database connection established');
});

pool.on('error', (err) => {
  logger.error({ err }, 'Unexpected database error');
});

pool.on('remove', () => {
  logger.debug('Database connection removed from pool');
});

export const getPool = () => pool;

export const withTransaction = async <T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const healthCheck = async (): Promise<boolean> => {
  try {
    await pool.query('SELECT 1');
    return true;
  } catch {
    return false;
  }
};
```

---

## 3. Redis Client

```typescript
// src/infrastructure/cache/RedisClient.ts
import { createClient, RedisClientType } from 'redis';
import { config } from '../../config';
import { logger } from '../../shared/utils/logger';

let redisClient: RedisClientType | null = null;

export const connectRedis = async (): Promise<RedisClientType> => {
  if (redisClient && redisClient.isOpen) {
    return redisClient;
  }

  redisClient = createClient({
    url: config.REDIS_URL,
  });

  redisClient.on('error', (err) => {
    logger.error({ err }, 'Redis connection error');
  });

  redisClient.on('connect', () => {
    logger.info('Redis connected');
  });

  await redisClient.connect();
  return redisClient;
};

export const getRedis = (): RedisClientType => {
  if (!redisClient) {
    throw new Error('Redis not connected');
  }
  return redisClient;
};

export const disconnectRedis = async (): Promise<void> => {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
};
```

```typescript
// src/infrastructure/cache/CacheService.ts
import { getRedis } from './RedisClient';

export class CacheService {
  async get<T>(key: string): Promise<T | null> {
    const redis = getRedis();
    const value = await redis.get(key);
    if (!value) return null;
    return JSON.parse(value) as T;
  }

  async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    const redis = getRedis();
    const serialized = JSON.stringify(value);
    if (ttlSeconds) {
      await redis.setEx(key, ttlSeconds, serialized);
    } else {
      await redis.set(key, serialized);
    }
  }

  async delete(key: string): Promise<void> {
    const redis = getRedis();
    await redis.del(key);
  }

  async exists(key: string): Promise<boolean> {
    const redis = getRedis();
    const result = await redis.exists(key);
    return result === 1;
  }
}

export const cacheService = new CacheService();
```

---

## 4. NATS Client

```typescript
// src/infrastructure/nats/NatsClient.ts
import { connect, NatsConnection, ConnectionOptions } from 'nats';
import { config } from '../../config';
import { logger } from '../../shared/utils/logger';

let nc: NatsConnection | null = null;

export const connectNATS = async (): Promise<NatsConnection> => {
  if (nc && nc.isClosed === false) {
    return nc;
  }

  const options: ConnectionOptions = {
    servers: [config.NATS_URL],
    maxReconnectAttempts: 5,
    reconnectTimeWait: 2000,
  };

  nc = await connect(options);

  nc.on('error', (err) => {
    logger.error({ err }, 'NATS connection error');
  });

  nc.on('reconnecting', () => {
    logger.warn('NATS reconnecting...');
  });

  nc.on('reconnected', () => {
    logger.info('NATS reconnected');
  });

  nc.on('close', () => {
    logger.warn('NATS connection closed');
  });

  logger.info('NATS connected');
  return nc;
};

export const getNATS = (): NatsConnection => {
  if (!nc || nc.isClosed) {
    throw new Error('NATS not connected');
  }
  return nc;
};

export const disconnectNATS = async (): Promise<void> {
  if (nc) {
    await nc.close();
    nc = null;
  }
};
```

```typescript
// src/infrastructure/nats/EventBus.ts
import { getNATS, connectNATS } from './NatsClient';
import { logger } from '../../shared/utils/logger';

export class EventBus {
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;
    await connectNATS();
    this.initialized = true;
  }

  async publish(subject: string, data: unknown): Promise<void> {
    const nc = getNATS();
    const payload = JSON.stringify(data);
    nc.publish(subject, payload);
    logger.debug({ subject, data }, 'Event published');
  }

  async subscribe(subject: string, callback: (data: unknown) => void): Promise<void> {
    const nc = getNATS();
    const subscription = nc.subscribe(subject);
    
    (async () => {
      for await (const msg of subscription) {
        try {
          const data = JSON.parse(msg.string());
          callback(data);
        } catch (err) {
          logger.error({ err, subject }, 'Error processing NATS message');
        }
      }
    })();

    logger.info({ subject }, 'NATS subscription created');
  }
}

export const eventBus = new EventBus();
```

---

## 5. Better-Auth Setup

```typescript
// src/infrastructure/auth/BetterAuthConfig.ts
import { betterAuth } from 'better-auth';
import { config } from '../../config';

export const auth = betterAuth({
  database: {
    type: 'postgresql',
    connectionString: config.DATABASE_URL,
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
  secret: config.JWT_SECRET,
});

export type Session = typeof auth.$Infer.Session;
```

---

## 6. Error Classes

```typescript
// src/shared/errors/AppError.ts
export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} not found`, 404, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401, 'UNAUTHORIZED');
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') {
    super(message, 403, 'FORBIDDEN');
    this.name = 'ForbiddenError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409, 'CONFLICT');
    this.name = 'ConflictError';
  }
}
```

```typescript
// src/shared/errors/index.ts
export * from './AppError';
```

---

## 7. Logger Setup

```typescript
// src/shared/utils/logger.ts
import pino from 'pino';
import { config } from '../../config';

const isDevelopment = config.NODE_ENV === 'development';

export const logger = pino({
  level: config.LOG_LEVEL,
  transport: isDevelopment ? {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
      ignore: 'pid,hostname',
    },
  } : undefined,
  formatters: {
    level: (label) => {
      return { level: label };
    },
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});

export const createChildLogger = (component: string) => {
  return logger.child({ component });
};
```

```typescript
// src/shared/utils/requestLogger.ts
import { Request, Response, NextFunction } from 'express';
import { logger } from './logger';
import { v4 as uuidv4 } from 'uuid';

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const requestId = req.headers['x-request-id'] as string || uuidv4();
  const startTime = Date.now();

  req.requestId = requestId;

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    logger.info({
      requestId,
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration,
    }, 'Request completed');
  });

  next();
};

declare global {
  namespace Express {
    interface Request {
      requestId: string;
    }
  }
}
```

---

## 8. Entry Point

```typescript
// src/index.ts
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'express';
import morgan from 'morgan';

import { config } from './config';
import { logger } from './shared/utils/logger';
import { requestLogger } from './shared/utils/requestLogger';
import { pool, healthCheck } from './infrastructure/database/connection';
import { connectRedis } from './infrastructure/cache/RedisClient';
import { connectNATS } from './infrastructure/nats/NatsClient';

import routes from './presentation/routes';
import { errorHandler } from './presentation/middleware/errorHandler';

const app = express();

// Security & Performance
app.use(helmet());
app.use(cors({ origin: config.CORS_ORIGIN }));
app.use(compression());

// Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(morgan('tiny'));
app.use(requestLogger);

// Routes
app.use('/api', routes);

// Error Handling
app.use(errorHandler);

// Health Check
app.get('/health', async (req, res) => {
  const dbHealthy = await healthCheck();
  const status = dbHealthy ? 'healthy' : 'unhealthy';
  const statusCode = dbHealthy ? 200 : 503;
  res.status(statusCode).json({ 
    status, 
    timestamp: new Date().toISOString(),
    services: { database: dbHealthy }
  });
});

// Start Server
const start = async () => {
  try {
    // Initialize connections
    logger.info('Initializing services...');
    
    await connectNATS();
    logger.info('NATS connected');

    await connectRedis();
    logger.info('Redis connected');

    // Test database connection
    await pool.query('SELECT 1');
    logger.info('Database connected');

    // Start HTTP server
    app.listen(config.PORT, () => {
      logger.info({ port: config.PORT, env: config.NODE_ENV }, 'Server started');
    });
  } catch (error) {
    logger.error({ error }, 'Failed to start server');
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down...');
  await pool.end();
  process.exit(0);
});

start();
```

---

## Summary

| Component | File | Purpose |
|-----------|------|---------|
| Env Config | `src/config/index.ts` | Load & validate env vars |
| Database | `src/infrastructure/database/connection.ts` | PostgreSQL pool |
| Redis | `src/infrastructure/cache/RedisClient.ts` | Cache client |
| NATS | `src/infrastructure/nats/NatsClient.ts` | Message broker |
| Auth | `src/infrastructure/auth/BetterAuthConfig.ts` | Better-auth setup |
| Errors | `src/shared/errors/AppError.ts` | Custom error classes |
| Logger | `src/shared/utils/logger.ts` | Pino logger |
| Entry | `src/index.ts` | App bootstrap |
