import { createClient, RedisClientType } from 'redis';
import {config} from "../../config";
import {logger} from "../../shared/utils/logger";
let redisClient: RedisClientType | null = null;

export const connectRedis = async (): Promise<RedisClientType> => {
    if (redisClient && redisClient.isOpen) {
        return redisClient
    }

    redisClient = createClient({
        url: config.REDIS_URL
    });

    redisClient.on('error', (err) => {
        logger.error({error: err}, 'Redis Connection Error');
    })

    redisClient.on('connect', () => {
        logger.info('Redis Client Connected');
    })

    await redisClient.connect();
    return redisClient;
}

export const getRedis = (): RedisClientType => {
    if (!redisClient) {
        throw new Error('Redis Client does not connected');
    }

    return redisClient;
}

export const disconnectRedis = async (): Promise<void> => {
    if (redisClient) {
        await redisClient.quit();
        redisClient = null;
    }
}