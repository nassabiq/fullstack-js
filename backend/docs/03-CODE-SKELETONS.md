# Code Skeleton Examples

## Table of Contents

1. [Domain Layer](#1-domain-layer)
2. [Application Layer](#2-application-layer)
3. [Infrastructure Layer](#3-infrastructure-layer)
4. [Presentation Layer](#4-presentation-layer)
5. [Config & Shared](#5-config--shared)
6. [Entry Point](#6-entry-point)

---

## 1. Domain Layer

### Entity

```typescript
// src/domain/entities/User.ts
export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserProps {
  email: string;
  passwordHash: string;
  name: string;
}
```

---

## 2. Application Layer

### DTO (Request + Response with Zod)

```typescript
// src/application/dto/auth/SignUpDTO.ts
import { z } from 'zod';

export const SignUpSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(1, 'Name is required'),
});

export type SignUpRequest = z.infer<typeof SignUpSchema>;

export const SignUpResponseSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  createdAt: z.date(),
});

export type SignUpResponse = z.infer<typeof SignUpResponseSchema>;
```

```typescript
// src/application/dto/user/UserDTO.ts
import { z } from 'zod';

export const UserSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type User = z.infer<typeof UserSchema>;

export const CreateUserSchema = z.object({
  email: z.string().email(),
  passwordHash: z.string(),
  name: z.string(),
});

export type CreateUserProps = z.infer<typeof CreateUserSchema>;
```

### Repository Interface

```typescript
// src/application/repositories/IUserRepository.ts
import { User, CreateUserProps } from '../dto/user/UserDTO';

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  create(props: CreateUserProps): Promise<User>;
  update(id: string, props: Partial<CreateUserProps>): Promise<User>;
  delete(id: string): Promise<void>;
}
```

### Repository Implementation

```typescript
// src/application/repositories/UserRepository.ts
import { Pool } from 'pg';
import { IUserRepository } from './IUserRepository';
import { User, CreateUserProps } from '../dto/user/UserDTO';

export class UserRepository implements IUserRepository {
  constructor(private pool: Pool) {}

  async findById(id: string): Promise<User | null> {
    const result = await this.pool.query(
      'SELECT * FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const result = await this.pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0] || null;
  }

  async create(props: CreateUserProps): Promise<User> {
    const result = await this.pool.query(
      `INSERT INTO users (email, password_hash, name, created_at, updated_at)
       VALUES ($1, $2, $3, NOW(), NOW()) RETURNING *`,
      [props.email, props.passwordHash, props.name]
    );
    return result.rows[0];
  }

  async update(id: string, props: Partial<CreateUserProps>): Promise<User> {
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (props.email) {
      updates.push(`email = $${paramIndex++}`);
      values.push(props.email);
    }
    if (props.name) {
      updates.push(`name = $${paramIndex++}`);
      values.push(props.name);
    }
    if (props.passwordHash) {
      updates.push(`password_hash = $${paramIndex++}`);
      values.push(props.passwordHash);
    }

    updates.push(`updated_at = NOW()`);
    values.push(id);

    const result = await this.pool.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
    return result.rows[0];
  }

  async delete(id: string): Promise<void> {
    await this.pool.query('DELETE FROM users WHERE id = $1', [id]);
  }
}
```

### Use Case

```typescript
// src/application/usecases/auth/SignUp.ts
import { IUserRepository } from '../../repositories/IUserRepository';
import { SignUpRequest, SignUpResponse, SignUpResponseSchema } from '../../dto/auth/SignUpDTO';
import { AppError } from '../../../shared/errors/AppError';

export class SignUp {
  constructor(private userRepository: IUserRepository) {}

  async execute(dto: SignUpRequest): Promise<SignUpResponse> {
    const existingUser = await this.userRepository.findByEmail(dto.email);
    if (existingUser) {
      throw new AppError('Email already registered', 400);
    }

    const user = await this.userRepository.create({
      email: dto.email,
      passwordHash: dto.password,
      name: dto.name,
    });

    return SignUpResponseSchema.parse(user);
  }
}
```

---

## 3. Infrastructure Layer

### Database Connection

```typescript
// src/infrastructure/database/connection.ts
import { Pool } from 'pg';
import { config } from '../../config';

export const pool = new Pool({
  connectionString: config.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});
```

### NATS Client

```typescript
// src/infrastructure/nats/NatsClient.ts
import { connect, NatsConnection } from 'nats';

let nc: NatsConnection | null = null;

export const connectNATS = async (): Promise<NatsConnection> => {
  if (nc) return nc;

  nc = await connect({
    servers: [process.env.NATS_URL || 'localhost:4222'],
  });

  nc.on('error', (err) => {
    console.error('NATS connection error:', err);
  });

  return nc;
};

export const getNATS = (): NatsConnection => {
  if (!nc) {
    throw new Error('NATS not connected');
  }
  return nc;
};
```

### Auth Adapter

```typescript
// src/infrastructure/auth/BetterAuthAdapter.ts
// Adapter for better-auth integration
export class BetterAuthAdapter {
  // Implementation for better-auth
}
```

---

## 4. Presentation Layer

### Middleware (Validation with Zod)

```typescript
// src/presentation/middleware/validation.ts
import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

export const validateRequest = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      next(error);
    }
  };
};
```

### Middleware (Error Handler)

```typescript
// src/presentation/middleware/errorHandler.ts
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../../shared/errors/AppError';
import { logger } from '../../shared/utils/logger';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: {
        message: err.message,
        code: err.name,
      },
    });
  }

  logger.error(err);
  return res.status(500).json({
    error: {
      message: 'Internal server error',
      code: 'INTERNAL_ERROR',
    },
  });
};
```

### Middleware (Auth)

```typescript
// src/presentation/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import { AppError } from '../../shared/errors/AppError';

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('No token provided', 401);
  }

  const token = authHeader.split(' ')[1];
  // Verify token with better-auth
  // Attach user to request
  next();
};
```

### Controller

```typescript
// src/presentation/controllers/AuthController.ts
import { Request, Response, NextFunction } from 'express';
import { SignUp } from '../../application/usecases/auth/SignUp';
import { SignUpSchema } from '../../application/dto/auth/SignUpDTO';

export class AuthController {
  constructor(private signUp: SignUp) {}

  signUp = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const dto = SignUpSchema.parse(req.body);
      const user = await this.signUp.execute(dto);
      res.status(201).json(user);
    } catch (error) {
      next(error);
    }
  };
}
```

### Route

```typescript
// src/presentation/routes/auth.routes.ts
import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { validateRequest } from '../middleware/validation';
import { SignUpSchema } from '../../application/dto/auth/SignUpDTO';

const router = Router();
const authController = new AuthController(/* inject dependencies */);

router.post('/signup', 
  validateRequest(SignUpSchema), 
  authController.signUp
);

export default router;
```

### Route Index

```typescript
// src/presentation/routes/index.ts
import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);

export default router;
```

---

## 5. Config & Shared

### Configuration

```typescript
// src/config/index.ts
import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  PORT: z.string().default('3000'),
  DATABASE_URL: z.string(),
  JWT_SECRET: z.string(),
  NATS_URL: z.string(),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
});

export const config = envSchema.parse(process.env);
```

### Custom Errors

```typescript
// src/shared/errors/AppError.ts
export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string) {
    super(`${resource} not found`, 404);
    this.name = 'NotFoundError';
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401);
    this.name = 'UnauthorizedError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
    this.name = 'ValidationError';
  }
}
```

### Logger (Pino)

```typescript
// src/shared/utils/logger.ts
import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: process.env.NODE_ENV !== 'production' ? {
    target: 'pino-pretty',
    options: {
      colorize: true,
    },
  } : undefined,
});
```

---

## 6. Entry Point

```typescript
// src/index.ts
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { config } from './config';
import { logger } from './shared/utils/logger';
import routes from './presentation/routes';
import { errorHandler } from './presentation/middleware/errorHandler';
import { pool } from './infrastructure/database/connection';
import { connectNATS } from './infrastructure/nats/NatsClient';

const app = express();

app.use(helmet());
app.use(cors({ origin: config.CORS_ORIGIN }));
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', routes);
app.use(errorHandler);

const start = async () => {
  try {
    await connectNATS();
    logger.info('NATS connected');

    app.listen(config.PORT, () => {
      logger.info(`Server running on port ${config.PORT}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

start();
```
