# Express.js Clean Architecture - Planning

This planning document is split into multiple files for better readability:

1. [01-PACKAGES.md](./01-PACKAGES.md) - Recommended packages
2. [02-FOLDER-STRUCTURE.md](./02-FOLDER-STRUCTURE.md) - Clean architecture folder structure
3. [03-CODE-SKELETONS.md](./03-CODE-SKELETONS.md) - Code skeleton examples
4. [04-PATTERN-FLOW.md](./04-PATTERN-FLOW.md) - Service repository pattern flow
5. [05-BEST-PRACTICES.md](./05-BEST-PRACTICES.md) - Best practices
6. [06-INFRASTRUCTURE-SETUP.md](./06-INFRASTRUCTURE-SETUP.md) - Infrastructure setup skeletons
7. [07-TESTING-SETUP.md](./07-TESTING-SETUP.md) - Testing setup and examples
8. [08-API-CURL-COMMANDS.md](./08-API-CURL-COMMANDS.md) - API endpoints and curl commands

## Quick Summary

- **18 production packages** recommended
- **Clean architecture** with 7 distinct layers
- **Service Repository Pattern** implementation
- **Production-grade** best practices

## Tech Stack

| Category       | Technology      |
| -------------- | --------------- |
| Web Framework  | Express.js ^5.x |
| Database       | PostgreSQL + pg |
| Auth           | better-auth     |
| Validation     | Zod             |
| Message Broker | NATS            |
| Logging        | Pino            |
| Migration      | node-pg-migrate |

## Next Steps

1. Install all dependencies
2. Set up TypeScript configuration
3. Create folder structure
4. Implement layer by layer (domain → application → infrastructure → presentation)
5. Add tests
6. Deploy to production
