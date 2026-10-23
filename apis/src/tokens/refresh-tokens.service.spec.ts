import { RefreshTokensService } from './refresh-tokens.service';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

describe('RefreshTokensService', () => {
  let db: any; let service: RefreshTokensService;
  beforeEach(() => { db = {}; service = new RefreshTokensService(db); });
  it('creates and returns a refresh token', async () => {
    const token = { idRefreshToken: 'rt-1', token: 'opaque' };
    db.insert = jest.fn(() => ({ values: () => ({ returning: async () => [token] }) }));
    await expect(service.create({ token: 'opaque' } as any)).resolves.toEqual(token);
  });
  it('returns null when token id is not found', async () => {
    db.select = jest.fn(() => ({ from: () => ({ where: async () => [] }) }));
    await expect(service.findById('missing')).resolves.toBeNull();
  });
  it('returns the token matching id', async () => {
    const token = { idRefreshToken: 'rt-1' };
    db.select = jest.fn(() => ({ from: () => ({ where: async () => [token] }) }));
    await expect(service.findById('rt-1')).resolves.toEqual(token);
  });
  it('updates a token after checking that it exists', async () => {
    const token = { idRefreshToken: 'rt-1' }; const updated = { ...token, revoked: true };
    db.select = jest.fn(() => ({ from: () => ({ where: async () => [token] }) }));
    db.update = jest.fn(() => ({ set: () => ({ where: () => ({ returning: async () => [updated] }) }) }));
    await expect(service.update('rt-1', { revoked: true } as any)).resolves.toEqual(updated);
    expect(db.update).toHaveBeenCalledTimes(1);
  });
  it('deletes a token by id', async () => {
    const where = jest.fn(async () => undefined);
    db.delete = jest.fn(() => ({ where }));
    await expect(service.delete('rt-1')).resolves.toBeUndefined();
    expect(where).toHaveBeenCalledTimes(1);
  });
});
