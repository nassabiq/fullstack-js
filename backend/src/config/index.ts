// src/config/index.ts
import {z} from "zod";
import dotenv from "dotenv";

dotenv.config();

const envSchema = z.object({
	NODE_ENV: z.enum(["development", "production", "test"]),

	// Server
	SERVER_PORT: z.coerce.number().default(3000),

	// Database
	DATABASE_URL: z.string().default("postgresql://postgres:postgres@localhost:5432/postgres"),
	DB_POOL_MAX: z.coerce.number().default(5),
	DB_IDLE_TIMEOUT: z.coerce.number().default(10000),
	DB_CONNECTION_TIMEOUT: z.coerce.number().default(3000),

	// JWT
	JWT_SECRET: z.string().default("dev-secret-key-change-in-production"),
	JWT_EXPIRES_IN: z.string().default("7d"),

	// Better Auth
	BETTER_AUTH_URL: z.string().optional(),

	// Email (optional)
	EMAIL_HOST: z.string().default('localhost'),
	EMAIL_PORT: z.coerce.number().default(1025),
	EMAIL_USER: z.string().optional(),
	EMAIL_PASSWORD: z.string().optional(),
	EMAIL_FROM: z.string().default('noreply@localhost'),

	// NATS (optional - can be disabled)
	NATS_URL: z.string(),

	// Redis (optional - can be disabled)
	REDIS_URL: z.string().optional(),

	// CORS
	CORS_ORIGIN: z.string().default("http://localhost:3000"),

	// Logging
	LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
});

export const config = envSchema.parse(process.env);

export type Config = z.infer<typeof envSchema>;
