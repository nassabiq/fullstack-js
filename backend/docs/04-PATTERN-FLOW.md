# Service Repository Pattern Flow

## Request Flow Diagram

```
HTTP Request
    ↓
[Presentation Layer]
    → Route → Controller → Middleware (auth, validation)
    ↓
[Application Layer]
    → Use Case → Repository → Database
    ↓
[Infrastructure Layer]
    → Database Connection → PostgreSQL
    ↓
HTTP Response
```

---

## Dependency Flow

```
Presentation
     ↓
Application
     ↓
┌──────────┴──────────┐
↓                     ↓
Domain            Infrastructure
Entities          Database Connection
                   External Services
```

---

## Key Principles

### 1. Domain Layer
- Pure data structures (entities)
- No external dependencies
- Only contains interfaces/types

### 2. Application Layer
- Use cases contain business logic
- DTOs with Zod for validation & transformation
- Repository (interface + implementation)
- Depends on domain for types

### 3. Infrastructure Layer
- Database connection (pool)
- Migration files
- External service adapters (NATS, Auth, Cache)
- No business logic

### 4. Presentation Layer
- HTTP handling (Express)
- Route definitions
- Controller request handling
- Middleware (auth, validation, error handling)
- Depends on application layer

---

## Dependency Injection Flow

```typescript
// 1. Application defines repository interface + implementation
// src/application/repositories/IUserRepository.ts
interface IUserRepository {
  findById(id: string): Promise<User | null>;
  create(props: CreateUserProps): Promise<User>;
}

// src/application/repositories/UserRepository.ts
class UserRepository implements IUserRepository {
  constructor(private pool: Pool) {}
}

// 2. Application uses repository interface
// src/application/usecases/auth/SignUp.ts
class SignUp {
  constructor(private userRepository: IUserRepository) {}
}

// 3. Presentation creates instances with DI
const pool = new Pool({ connectionString: config.DATABASE_URL });
const userRepository = new UserRepository(pool);
const signUp = new SignUp(userRepository);
const authController = new AuthController(signUp);
```

---

## Pattern Benefits

| Benefit | Description |
|---------|-------------|
| **Testability** | Easy to mock dependencies |
| **Separation of Concerns** | Each layer has single responsibility |
| **Flexibility** | Swap implementations without changing business logic |
| **Maintainability** | Clear code organization |
| **Scalability** | Easy to add new features |

---

## Repository Location

### Interface (Application)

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

### Implementation (Application)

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

  async create(props: CreateUserProps): Promise<User> {
    const result = await this.pool.query(
      `INSERT INTO users (email, password_hash, name, created_at, updated_at)
       VALUES ($1, $2, $3, NOW(), NOW()) RETURNING *`,
      [props.email, props.passwordHash, props.name]
    );
    return result.rows[0];
  }
  // ... other methods
}
```

---

## Use Case Flow Example: Sign Up

```
1. Client POST /api/auth/signup
        ↓
2. Route matches POST /signup
        ↓
3. Middleware: validateRequest(SignUpSchema)
   - Validates request body with Zod
   - Passes to controller
        ↓
4. Controller: AuthController.signUp()
   - Calls SignUp.execute(dto)
        ↓
5. Use Case: SignUp.execute()
   - Calls userRepository.findByEmail()
   - Throws error if email exists
   - Calls userRepository.create()
   - Returns SignUpResponse
        ↓
6. Repository: UserRepository.create()
   - Executes INSERT SQL via pool
   - Returns User
        ↓
7. Response: 201 Created (JSON)
```

---

## Data Transformation

```
Client Request (JSON)
         ↓
Zod Validation → Request DTO
         ↓
Use Case → Business Logic
         ↓
Repository → SQL Query
         ↓
Database → User Entity → Response DTO → Client Response (JSON)
```
