// src/infrastructure/cache/CacheService.ts
import { getRedis } from './redis-client';

export class CacheService {
    async get<T>(key: string): Promise<T | null> {
        const redis = getRedis();
        const value = await redis.get(key);
        if (!value) return null;
        return JSON.parse(value) as T;
    }

    async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
        const redis = getRedis();
        const serialized = JSON.stringify(value);
        if (ttlSeconds) {
            await redis.setEx(key, ttlSeconds, serialized);
        } else {
            await redis.set(key, serialized);
        }
    }

    async delete(key: string): Promise<void> {
        const redis = getRedis();
        await redis.del(key);
    }

    async exists(key: string): Promise<boolean> {
        const redis = getRedis();
        const result = await redis.exists(key);
        return result === 1;
    }
}

export const cacheService = new CacheService();