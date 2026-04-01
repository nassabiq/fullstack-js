// src/config/database.ts
import { Pool, PoolConfig } from 'pg';
import { config } from './index';

export const poolConfig: PoolConfig = {
    connectionString: config.DATABASE_URL,
    max: config.DB_POOL_MAX,
    idleTimeoutMillis: config.DB_IDLE_TIMEOUT,
    connectionTimeoutMillis: config.DB_CONNECTION_TIMEOUT,
};