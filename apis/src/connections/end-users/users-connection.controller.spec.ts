import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { UsersConnectionController } from './users-connection.controller';
import type { UsersConnectionService } from './users-connection.service';

describe('UsersConnectionController', () => {
  let service: jest.Mocked<UsersConnectionService>;
  let controller: UsersConnectionController;

  beforeEach(() => {
    service = {
      findAllByIdUser: jest.fn(),
      unlink: jest.fn(),
    } as any;
    controller = new UsersConnectionController(service);
  });

  describe('getMyIdentities', () => {
    it('returns mapped identities with provider, creationDate, lastUsedAt', async () => {
      const connections = [
        { provider: 'google', creationDate: new Date('2024-01-01'), lastUsedAt: new Date('2024-01-15') },
        { provider: 'facebook', creationDate: new Date('2024-02-01'), lastUsedAt: new Date('2024-02-15') },
      ];
      service.findAllByIdUser.mockResolvedValue(connections as any);
      const user = { type: 'user', id: 'user-1', roles: [] } as any;

      const result = await controller.getMyIdentities(user);

      expect(service.findAllByIdUser).toHaveBeenCalledWith('user-1');
      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({ provider: 'google', creationDate: connections[0].creationDate, lastUsedAt: connections[0].lastUsedAt });
      expect(result[1]).toEqual({ provider: 'facebook', creationDate: connections[1].creationDate, lastUsedAt: connections[1].lastUsedAt });
    });

    it('returns empty array when no connections', async () => {
      service.findAllByIdUser.mockResolvedValue([] as any);
      const user = { type: 'user', id: 'user-1', roles: [] } as any;

      const result = await controller.getMyIdentities(user);

      expect(result).toEqual([]);
    });
  });

  describe('unlinkIdentity', () => {
    it('unlinks identity and returns success', async () => {
      service.unlink.mockResolvedValue(undefined as any);
      const actor = { type: 'user', id: 'user-1', roles: [] } as any;

      const result = await controller.unlinkIdentity(actor, 'google');

      expect(service.unlink).toHaveBeenCalledWith(actor, 'google');
      expect(result).toEqual({ success: true });
    });
  });
});
