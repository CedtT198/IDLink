import { Injectable, Logger } from '@nestjs/common';
import type { ThrottlerStorage } from '@nestjs/throttler';
import type { ThrottlerStorageRecord } from '@nestjs/throttler/dist/throttler-storage-record.interface';
import type Redis from 'ioredis';

/**
 * Stockage Redis des compteurs de rate limiting.
 *
 * Pourquoi pas le stockage mémoire par défaut ?
 *  - il est perdu à chaque redémarrage,
 *  - il n'est pas partagé entre plusieurs instances de l'API (chaque instance laisserait
 *    passer `limit` requêtes, donc N instances = N x la limite).
 *
 * L'incrément + l'expiration + le blocage sont faits dans UN script Lua => atomique.
 */
const INCREMENT_SCRIPT = `
local hitsKey  = KEYS[1]
local blockKey = KEYS[2]
local ttl      = tonumber(ARGV[1])
local limit    = tonumber(ARGV[2])
local blockMs  = tonumber(ARGV[3])

local blockedFor = redis.call('PTTL', blockKey)
if blockedFor > 0 then
  local hits = tonumber(redis.call('GET', hitsKey) or '0')
  local left = redis.call('PTTL', hitsKey)
  if left < 0 then left = ttl end
  return {hits, left, 1, blockedFor}
end

local hits = redis.call('INCR', hitsKey)
if hits == 1 then redis.call('PEXPIRE', hitsKey, ttl) end
local left = redis.call('PTTL', hitsKey)
if left < 0 then
  redis.call('PEXPIRE', hitsKey, ttl)
  left = ttl
end

if hits > limit and blockMs > 0 then
  redis.call('SET', blockKey, '1', 'PX', blockMs)
  return {hits, left, 1, blockMs}
end
return {hits, left, 0, 0}
`;

@Injectable()
export class RedisThrottlerStorage implements ThrottlerStorage {
    private readonly logger = new Logger(RedisThrottlerStorage.name);

    constructor(private readonly redis: Redis) {}

    async increment(key: string, ttl: number, limit: number, blockDuration: number, throttlerName: string): Promise<ThrottlerStorageRecord> {
        const hitsKey = `throttle:${throttlerName}:${key}`;
        const blockKey = `${hitsKey}:blocked`;

        try {
            const [totalHits, timeToExpireMs, blocked, blockLeftMs] = (await this.redis.eval(
                INCREMENT_SCRIPT,
                2,
                hitsKey,
                blockKey,
                ttl,
                limit,
                blockDuration,
            )) as [number, number, number, number];

            return {
                totalHits,
                timeToExpire: Math.ceil(timeToExpireMs / 1000),
                isBlocked: blocked === 1,
                timeToBlockExpire: Math.ceil(blockLeftMs / 1000),
            };
        } catch (err: any) {
            // Si Redis est indisponible on préfère laisser passer (fail-open) plutôt que de mettre toute l'API
            // hors service. Les routes critiques (login) restent protégées par le verrouillage de compte.
            this.logger.error(`Redis indisponible pour le rate limiting : ${err?.message}`);
            return { totalHits: 1, timeToExpire: Math.ceil(ttl / 1000), isBlocked: false, timeToBlockExpire: 0 };
        }
    }
}
