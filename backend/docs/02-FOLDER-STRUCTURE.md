# Clean Architecture Folder Structure

## Overview

This project follows **Clean Architecture** with 4 main layers:

```
src/
├── domain/           → Layer 1: Business entities
├── application/      → Layer 2: Use cases, DTOs, Repositories
├── infrastructure/   → Layer 3: DB connection, migrations, adapters
├── presentation/     → Layer 4: HTTP concerns
├── config/           → Configuration
├── shared/           → Shared utilities
└── index.js          → Entry point
```

---

## Full Folder Structure

```
backend/
├── src/
│   ├── domain/                    # Layer 1: Business entities & rules
│   │   └── entities/              # Core business objects
│   │       └── User.ts
│   │
│   ├── application/               # Layer 2: Use cases & business logic
│   │   ├── usecase/                # Application-specific business rules
│   │   │   ├── auth/
│   │   │   │   ├── SignUp.ts
│   │   │   │   └── SignIn.ts
│   │   │   └── user/
│   │   │       ├── GetUser.ts
│   │   │       └── UpdateUser.ts
│   │   ├── dto/                    # Data transfer objects (Zod schemas)
│   │   │   ├── auth/
│   │   │   │   ├── SignUpDTO.ts
│   │   │   │   └── SignInDTO.ts
│   │   │   └── user/
│   │   │       ├── UserDTO.ts
│   │   │       └── CreateUserDTO.ts
│   │   └── repository/             # Repository interface + implementation
│   │       ├── IUserRepository.ts
│   │       └── UserRepository.ts
│   │
│   ├── infrastructure/            # Layer 3: External concerns
│   │   ├── database/
│   │   │   ├── migrations/        # SQL migration files
│   │   │   │   ├── 001_initial_schema.sql
│   │   │   │   └── 002_add_users.sql
│   │   │   └── connection.ts      # Database connection pool
│   │   ├── auth/
│   │   │   └── BetterAuthAdapter.ts
│   │   ├── nats/
│   │   │   └── NatsClient.ts
│   │   └── cache/
│   │       └── RedisClient.ts     # Optional: Redis caching
│   │
│   ├── presentation/              # Layer 4: HTTP concerns
│   │   ├── controllers/           # Request handlers
│   │   │   ├── AuthController.ts
│   │   │   └── UserController.ts
│   │   ├── routes/                # Route definitions
│   │   │   ├── auth.routes.ts
│   │   │   └── user.routes.ts
│   │   ├── middleware/            # Express middleware
│   │   │   ├── auth.ts            # JWT/auth middleware
│   │   │   ├── validation.ts      # Zod validation middleware
│   │   │   ├── errorHandler.ts    # Global error handler
│   │   │   ├── rateLimiter.ts     # Rate limiting
│   │   │   └── logger.ts          # Request logging
│   │   └── validators/            # Zod schemas
│   │       ├── auth.validator.ts
│   │       └── user.validator.ts
│   │
│   ├── config/                     # Configuration
│   │   ├── index.ts               # Config loader
│   │   ├── database.ts           # DB config
│   │   ├── auth.ts               # Auth config
│   │   └── nats.ts               # NATS config
│   │
│   ├── shared/                     # Shared utilities
│   │   ├── errors/               # Custom exceptions
│   │   │   ├── AppError.ts
│   │   │   └── NotFoundError.ts
│   │   ├── utils/                # Helper functions
│   │   │   ├── logger.ts
│   │   │   └── env.ts
│   │   └── constants/
│   │       └── index.ts
│   │
│   └── index.ts                   # Application entry point
│
├── tests/                          # Test files (mirrors src)
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── .env                            # Environment variables
├── .env.example                   # Environment template
├── .prettierrc                    # Prettier config
├── .eslintrc.js                    # ESLint config
├── nodemon.json                    # Nodemon config
├── package.json
└── tsconfig.json                   # (If using TypeScript)
```

---

## Layer Responsibilities

### Domain Layer
- Pure business logic (entities)
- No external dependencies
- Contains only data structures

### Application Layer
- Usecases contain business logic
- DTOs with Zod for validation & transformation
- Repository (interface + implementation)

### Infrastructure Layer
- Database connection
- External API integrations (NATS, Auth, Cache)
- Migration files
- Adapters for external services

### Presentation Layer
- HTTP routing
- Controllers
- Middleware (auth, validation, error handling)
- Request validators (Zod)

---

## File Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Entity | `{Name}.ts` | `User.ts` |
| Interface | `I{Name}Repository.ts` | `IUserRepository.ts` |
| Usecase | `{Action}{Entity}.ts` | `SignUp.ts` |
| Repository | `{Name}Repository.ts` | `UserRepository.ts` |
| Controller | `{Name}Controller.ts` | `AuthController.ts` |
| Route | `{name}.routes.ts` | `auth.routes.ts` |
| Validator | `{name}.validator.ts` | `auth.validator.ts` |
| Middleware | `{name}.ts` | `errorHandler.ts` |
| Error | `{Name}Error.ts` | `AppError.ts` |
