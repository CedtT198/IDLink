import { Logger } from '@nestjs/common';
import type Redis from 'ioredis';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { RedisThrottlerStorage } from './redis-throttler.storage';

describe('RedisThrottlerStorage', () => {
  const evalMock = jest.fn<(...args: unknown[]) => Promise<unknown>>();
  let storage: RedisThrottlerStorage;
  let errorSpy: ReturnType<typeof jest.spyOn>;
  
  beforeEach(() => {
    evalMock.mockReset();
    errorSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    storage = new RedisThrottlerStorage({ eval: evalMock } as unknown as Redis);
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('runs one atomic Lua script with namespaced hit and block keys', async () => {
    evalMock.mockResolvedValue([1, 60000, 0, 0]);

    await storage.increment('1.2.3.4', 60000, 5, 300000, 'default');

    expect(evalMock).toHaveBeenCalledTimes(1);
    expect(evalMock).toHaveBeenCalledWith(
      expect.stringContaining('INCR'),
      2,
      'throttle:default:1.2.3.4',
      'throttle:default:1.2.3.4:blocked',
      60000,
      5,
      300000,
    );
  });

  it('isolates counters per throttler name', async () => {
    evalMock.mockResolvedValue([1, 1000, 0, 0]);

    await storage.increment('ip', 1000, 5, 0, 'login');
    await storage.increment('ip', 1000, 5, 0, 'read');

    expect(evalMock.mock.calls[0][2]).toBe('throttle:login:ip');
    expect(evalMock.mock.calls[1][2]).toBe('throttle:read:ip');
  });

  it('maps a regular hit to a non-blocked record', async () => {
    evalMock.mockResolvedValue([3, 45000, 0, 0]);

    await expect(storage.increment('ip', 60000, 5, 300000, 'default')).resolves.toEqual({
      totalHits: 3,
      timeToExpire: 45,
      isBlocked: false,
      timeToBlockExpire: 0,
    });
  });

  it('maps a blocked client and converts the remaining block time to seconds', async () => {
    evalMock.mockResolvedValue([6, 20000, 1, 300000]);

    await expect(storage.increment('ip', 60000, 5, 300000, 'default')).resolves.toEqual({
      totalHits: 6,
      timeToExpire: 20,
      isBlocked: true,
      timeToBlockExpire: 300,
    });
  });

  it('rounds partial seconds up so a client is never told to retry too early', async () => {
    evalMock.mockResolvedValue([2, 1001, 1, 1]);

    const record = await storage.increment('ip', 60000, 5, 1000, 'default');

    expect(record.timeToExpire).toBe(2);
    expect(record.timeToBlockExpire).toBe(1);
  });
  
  describe('when Redis is unavailable', () => {
    it('fails open instead of throwing', async () => {
      evalMock.mockRejectedValue(new Error('ECONNREFUSED'));

      await expect(storage.increment('ip', 60000, 5, 300000, 'default')).resolves.toEqual({
        totalHits: 1,
        timeToExpire: 60,
        isBlocked: false,
        timeToBlockExpire: 0,
      });
    });

    it('rounds the fallback ttl up to whole seconds', async () => {
      evalMock.mockRejectedValue(new Error('timeout'));

      const record = await storage.increment('ip', 1500, 5, 0, 'default');

      expect(record.timeToExpire).toBe(2);
    });

    it('logs the failure reason server-side', async () => {
      evalMock.mockRejectedValue(new Error('ECONNREFUSED'));

      await storage.increment('ip', 60000, 5, 300000, 'default');

      expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('ECONNREFUSED'));
    });

    it('also fails open on a non-Error rejection', async () => {
      evalMock.mockRejectedValue(undefined);

      const record = await storage.increment('ip', 60000, 5, 300000, 'default');

      expect(record.isBlocked).toBe(false);
      expect(record.totalHits).toBe(1);
    });
  });
});
