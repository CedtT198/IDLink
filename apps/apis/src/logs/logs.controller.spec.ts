import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { LogsController } from './logs.controller';
import type { LogsService } from './logs.service';

describe('LogsController', () => {
  let logsService: jest.Mocked<LogsService>;
  let controller: LogsController;
  const actor = { type: 'developer', id: 'dev-1', roles: [] } as any;

  beforeEach(() => {
    logsService = {
      record: jest.fn(),
      findAll: jest.fn(),
      findOneForActor: jest.fn(),
    } as any;
    controller = new LogsController(logsService);
  });

  describe('findAll', () => {
    it('sets idTenant from tenant guard and returns paginated logs', async () => {
      const filter = { page: 1, limit: 20 } as any;
      const result = { items: [{ idLog: 'l1' }], meta: { page: 1, limit: 20, total: 1, totalPages: 1 } };
      logsService.findAll.mockResolvedValue(result as any);

      const response = await controller.findAll(filter, 'tenant-1');

      expect(logsService.findAll).toHaveBeenCalledWith(expect.objectContaining({ idTenant: 'tenant-1' }));
      expect(response).toEqual(result);
    });
  });

  describe('findAllByActor', () => {
    it('sets actor info and idTenant then returns paginated logs', async () => {
      const filter = { page: 1, limit: 10 } as any;
      const result = { items: [], meta: { page: 1, limit: 10, total: 0, totalPages: 0 } };
      logsService.findAll.mockResolvedValue(result as any);

      const response = await controller.findAllByActor(filter, actor, 'tenant-1');

      expect(logsService.findAll).toHaveBeenCalledWith(expect.objectContaining({
        actorType: 'developer',
        actorId: 'dev-1',
        idTenant: 'tenant-1',
      }));
      expect(response).toEqual(result);
    });
  });

  describe('findOne', () => {
    it('returns a single log for actor', async () => {
      const log = { idLog: 'l1', description: 'Test log' };
      logsService.findOneForActor.mockResolvedValue(log as any);

      const result = await controller.findOne('l1', actor);

      expect(logsService.findOneForActor).toHaveBeenCalledWith('l1', actor);
      expect(result).toEqual(log);
    });
  });
});
