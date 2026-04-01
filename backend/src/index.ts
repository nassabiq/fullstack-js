import express from "express";
import compression from "express";

import helmet from "helmet";
import cors from "cors";
import {config} from "./config";
import morgan from "morgan";
import {requestLogger} from "./shared/utils/request-logger";
import {healthCheck, pool} from "./infrastructure/database/connection";
import {logger} from "./shared/utils/logger";
import {connectRedis} from "./infrastructure/cache/redis-client";
import {connectNats} from "./infrastructure/nats/nats-client";
import {eventBus} from "./infrastructure/nats/event-bus";
import {startEmailSubscriber} from "./infrastructure/nats/email-subscriber";
import routes from "./presentation/routes";
import {errorHandler} from "./presentation/middleware/errorHandler";

const app = express();

// Security & Performance
app.use(helmet());
app.use(cors({origin: config.CORS_ORIGIN}));
app.use(compression());

// Parsing
app.use(express.json());
app.use(express.urlencoded({extended: true}));

// Logging
app.use(morgan("tiny"));
app.use(requestLogger);

// Routes
app.use("/api", routes);

// Error Handling
app.use(errorHandler);

// Health Check
app.get("/health", async (req, res) => {
	const dbHealthy = await healthCheck();
	const status = dbHealthy ? "healthy" : "unhealthy";
	const statusCode = dbHealthy ? 200 : 503;
	res.status(statusCode).json({
		status,
		timestamp: new Date().toISOString(),
		services: {database: dbHealthy},
	});
});

// Start Server
const start = async () => {
	try {
		logger.info("Initializing services...");

		await connectNats();
		logger.info("NATS connected");

		// Initialize event bus
		await eventBus.initialize();
		
		// Start email subscriber (listens to NATS for email events)
		await startEmailSubscriber();

		await connectRedis();
		logger.info("Redis connected");

		// Test database connection
		await pool.query("SELECT 1");
		logger.info("Database connected");

		// Start HTTP server
		app.listen(config.SERVER_PORT, () => {
			logger.info({port: config.SERVER_PORT, env: config.NODE_ENV}, "Server started");
		});
	} catch (error) {
		logger.error({error}, "Failed to start server");
		process.exit(1);
	}
};

// Graceful shutdown
process.on("SIGTERM", async () => {
	logger.info("SIGTERM received, shutting down...");
	await pool.end();
	process.exit(0);
});

start().then(() => console.log("Server started"));
