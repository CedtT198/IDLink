import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { ApplicationConnectionsController } from './application-connections.controller';
import type { ApplicationConnectionsService } from './application-connections.service';
import type { ApplicationsService } from '../applications.service';

describe('ApplicationConnectionsController', () => {
  let service: jest.Mocked<ApplicationConnectionsService>;
  let appService: jest.Mocked<ApplicationsService>;
  let controller: ApplicationConnectionsController;

  beforeEach(() => {
    service = {
      findAllByIdApplication: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    } as any;
    appService = {
      assertOwnedByActor: jest.fn(),
      assertBelongsToTenant: jest.fn(),
    } as any;
    controller = new ApplicationConnectionsController(service, appService);
  });

  describe('findAllByIdApplication', () => {
    it('returns all connections for an application', async () => {
      const connections = [
        { idApplication: 'app-1', idExternalProviders: 'p1' },
        { idApplication: 'app-1', idExternalProviders: 'p2' },
      ];
      service.findAllByIdApplication.mockResolvedValue(connections as any);

      const result = await controller.findAllByIdApplication('app-1');

      expect(service.findAllByIdApplication).toHaveBeenCalledWith('app-1');
      expect(result).toEqual(connections);
    });
  });

  describe('create', () => {
    it('asserts ownership and creates connection', async () => {
      const dto = { idApplication: 'app-1', idExternalProviders: 'p1' };
      const actor = { type: 'developer', id: 'dev-1', roles: [] } as any;
      appService.assertOwnedByActor.mockResolvedValue('tenant-1');
      service.create.mockResolvedValue(dto as any);

      const result = await controller.create(dto as any, actor);

      expect(appService.assertOwnedByActor).toHaveBeenCalledWith('app-1', actor);
      expect(service.create).toHaveBeenCalledWith(dto, 'tenant-1', actor);
      expect(result).toEqual(dto);
    });
  });

  describe('delete', () => {
    it('asserts ownership and deletes connection', async () => {
      const actor = { type: 'developer', id: 'dev-1', roles: [] } as any;
      appService.assertOwnedByActor.mockResolvedValue('tenant-1');
      service.delete.mockResolvedValue(undefined as any);

      await controller.delete('app-1', 'p1', actor);

      expect(appService.assertOwnedByActor).toHaveBeenCalledWith('app-1', actor);
      expect(service.delete).toHaveBeenCalledWith('app-1', 'p1', 'tenant-1', actor);
    });
  });
});
