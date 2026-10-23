import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { DevelopersConnectionController } from './developers-connection.controller';
import type { DevelopersConnectionService } from './developers-connection.service';

describe('DevelopersConnectionController', () => {
  let service: jest.Mocked<DevelopersConnectionService>;
  let controller: DevelopersConnectionController;

  beforeEach(() => {
    service = {
      findAllByIdDev: jest.fn(),
      unlink: jest.fn(),
    } as any;
    controller = new DevelopersConnectionController(service);
  });

  describe('getMyIdentities', () => {
    it('returns mapped identities with provider, creationDate, lastUsedAt', async () => {
      const connections = [
        { provider: 'google', creationDate: new Date('2024-01-01'), lastUsedAt: new Date('2024-01-15') },
        { provider: 'github', creationDate: new Date('2024-03-01'), lastUsedAt: new Date('2024-03-15') },
      ];
      service.findAllByIdDev.mockResolvedValue(connections as any);
      const user = { type: 'developer', id: 'dev-1', roles: [] } as any;

      const result = await controller.getMyIdentities(user);

      expect(service.findAllByIdDev).toHaveBeenCalledWith('dev-1');
      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({ provider: 'google', creationDate: connections[0].creationDate, lastUsedAt: connections[0].lastUsedAt });
      expect(result[1]).toEqual({ provider: 'github', creationDate: connections[1].creationDate, lastUsedAt: connections[1].lastUsedAt });
    });

    it('returns empty array when no connections', async () => {
      service.findAllByIdDev.mockResolvedValue([] as any);
      const user = { type: 'developer', id: 'dev-1', roles: [] } as any;

      const result = await controller.getMyIdentities(user);

      expect(result).toEqual([]);
    });
  });

  describe('unlinkIdentity', () => {
    it('unlinks identity and returns success', async () => {
      service.unlink.mockResolvedValue(undefined as any);
      const actor = { type: 'developer', id: 'dev-1', roles: [] } as any;

      const result = await controller.unlinkIdentity(actor, 'github');

      expect(service.unlink).toHaveBeenCalledWith(actor, 'github');
      expect(result).toEqual({ success: true });
    });
  });
});
