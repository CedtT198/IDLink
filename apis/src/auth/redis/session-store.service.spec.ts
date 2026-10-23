const mockRedis = {
  set: jest.fn<(key: string, value: string, mode: 'EX', ttl: number) => Promise<string>>(),
  get: jest.fn<() => Promise<string | null | undefined>>(),
  getdel: jest.fn<(key: string) => Promise<string | null>>(),
  del: jest.fn(),
  quit: jest.fn(),
};
jest.mock('ioredis', () => ({ __esModule: true, default: jest.fn(() => mockRedis) }));
import { SessionStoreService } from './session-store.service';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

describe('SessionStoreService', () => {
  let service: SessionStoreService;
  beforeEach(() => { jest.clearAllMocks(); service = new SessionStoreService(); });
  it('stores JSON with expiration seconds', async () => {
    mockRedis.set.mockResolvedValue('OK');
    await service.set('session:1', { userId: 'u1' }, { ttlSeconds: 60 });
    expect(mockRedis.set).toHaveBeenCalledWith('session:1', '{"userId":"u1"}', 'EX', 60);
  });
  it('reads and parses JSON values', async () => {
    mockRedis.get.mockResolvedValue('{"step":"login"}');
    await expect(service.get('session:1')).resolves.toEqual({ step: 'login' });
  });
  it.each([null, undefined, ''])('returns null for missing values (%s)', async (value) => {
    mockRedis.get.mockResolvedValue(value);
    await expect(service.get('missing')).resolves.toBeNull();
  });
  it('uses GETDEL for atomic read-and-delete', async () => {
    mockRedis.getdel.mockResolvedValue('{"nonce":"n1"}');
    await expect(service.getAndDelete('nonce')).resolves.toEqual({ nonce: 'n1' });
    expect(mockRedis.getdel).toHaveBeenCalledWith('nonce');
  });
  it('returns null when getAndDelete finds no value', async () => {
    mockRedis.getdel.mockResolvedValue(null);
    await expect(service.getAndDelete('missing')).resolves.toBeNull();
  });
  it('deletes a key', async () => {
    await service.delete('session:1'); expect(mockRedis.del).toHaveBeenCalledWith('session:1');
  });
  it('closes the Redis connection on module destruction', async () => {
    await service.onModuleDestroy(); expect(mockRedis.quit).toHaveBeenCalledTimes(1);
  });
  it('propagates malformed JSON instead of silently accepting corrupted state', async () => {
    mockRedis.get.mockResolvedValue('{broken');
    await expect(service.get('session:1')).rejects.toThrow(SyntaxError);
  });
});
