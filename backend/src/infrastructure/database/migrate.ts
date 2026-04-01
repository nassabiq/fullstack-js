import {Sequelize} from "sequelize";
import {config} from "../../config";
import {logger} from "../../shared/utils/logger";
import {readdirSync} from "fs";
import {join} from "path";

async function runMigrations() {
	const sequelize = new Sequelize(config.DATABASE_URL, {
		logging: false,
		dialect: "postgres",
	});

	try {
		await sequelize.authenticate();
		logger.info("Database connection established");

		// Get all migration files
		const migrationsDir = join(__dirname, "migrations");
		const files = readdirSync(migrationsDir)
			.filter((f) => f.endsWith(".ts") || f.endsWith(".js"))
			.sort();

		for (const file of files) {
			logger.info(`Running migration: ${file}`);
			const migration = require(join(migrationsDir, file));

			if (migration.default && typeof migration.default.up === "function") {
				await migration.default.up(sequelize.getQueryInterface(), Sequelize);
				logger.info(`Migration completed: ${file}`);
			}
		}

		logger.info("All migrations completed successfully");
	} catch (error) {
		logger.error({error}, "Migration failed");
		process.exit(1);
	} finally {
		await sequelize.close();
	}
}

// Run migrations if executed directly
runMigrations();
