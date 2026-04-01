import {Pool, PoolClient} from "pg";
import {poolConfig} from "../../config/database";
import {logger} from "../../shared/utils/logger";

export const pool = new Pool(poolConfig);

pool.on("connect", () => {
	logger.info("New Database connection is established");
});

pool.on("error", (err) => {
	logger.error({err}, "Unexpected database error");
});

pool.on("remove", () => {
	logger.info("Removing Database connection");
});

export const getPool = async () => pool;

export const withTransaction = async <T>(callback: (client: PoolClient) => Promise<T>): Promise<T> => {
	const client = await pool.connect();
	try {
		await client.query("BEGIN");
		const result = await callback(client);
		await client.query("COMMIT");
		return result;
	} catch (error) {
		await client.query("ROLLBACK");
		throw error;
	} finally {
		client.release();
	}
};

export const healthCheck = async (): Promise<boolean> => {
	try {
		await pool.query("SELECT 1");
		return true;
	} catch {
		return false;
	}
};
