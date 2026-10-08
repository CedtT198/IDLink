import { Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

interface SetOptions {
    ttlSeconds: number;
}

@Injectable()
export class SessionStoreService implements OnModuleDestroy {
    private readonly redis: Redis;

    constructor() {
        this.redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379');
    }
    
    get client(): Redis {
        return this.redis;
    }

    async set(key: string, value: unknown, options: SetOptions): Promise<void> {
        await this.redis.set(key, JSON.stringify(value), 'EX', options.ttlSeconds);
    }

    // async get<T = unknown>(key: string): Promise<T | null> {
    async get<T = unknown>(key: string): Promise<T | null> {
        const raw = await this.redis.get(key);
        if (!raw) return null;
        return JSON.parse(raw) as T;
    }
    
    async getAndDelete<T = unknown>(key: string): Promise<T | null> {
        const raw = await this.redis.getdel(key);
        if (!raw) return null;
        return JSON.parse(raw) as T;
    }

    async delete(key: string): Promise<void> {
        await this.redis.del(key);
    }

    async onModuleDestroy() {
        await this.redis.quit();
    }
}