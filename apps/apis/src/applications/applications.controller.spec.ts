import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { ApplicationsController } from './applications.controller';
import type { ApplicationsService } from './applications.service';
import type { ApplicationTypeService } from './type/application-type.service';

describe('ApplicationsController', () => {
  let applicationsService: jest.Mocked<ApplicationsService>;
  let appTypeService: jest.Mocked<ApplicationTypeService>;
  let controller: ApplicationsController;
  const actor = { type: 'developer', id: 'dev-1', roles: [] } as any;

  beforeEach(() => {
    applicationsService = {
      create: jest.fn(),
      findAllByIdTenant: jest.fn(),
      findByIdForActor: jest.fn(),
      findById: jest.fn(),
      updateForActor: jest.fn(),
      deleteForActor: jest.fn(),
    } as any;
    appTypeService = {
      findAll: jest.fn(),
    } as any;
    controller = new ApplicationsController(applicationsService, appTypeService);
  });

  describe('create', () => {
    it('creates an application', async () => {
      const dto = { name: 'My App', idTenant: 'tenant-1' } as any;
      const result = { application: { idApplication: 'app-1' }, clientSecret: 'secret' };
      applicationsService.create.mockResolvedValue(result as any);

      const response = await controller.create(dto, actor);

      expect(applicationsService.create).toHaveBeenCalledWith(dto, actor);
      expect(response).toEqual(result);
    });
  });

  describe('findAll', () => {
    it('returns all applications in a tenant', async () => {
      const apps = [{ idApplication: 'app-1', name: 'App 1' }];
      applicationsService.findAllByIdTenant.mockResolvedValue(apps as any);

      const result = await controller.findAll('tenant-1');

      expect(applicationsService.findAllByIdTenant).toHaveBeenCalledWith('tenant-1');
      expect(result).toEqual(apps);
    });
  });

  describe('findAllTypes', () => {
    it('returns all application types', async () => {
      const types = [{ idApplicationType: 't1', name: 'Web' }];
      appTypeService.findAll.mockResolvedValue(types as any);

      const result = await controller.findAllTypes();

      expect(appTypeService.findAll).toHaveBeenCalled();
      expect(result).toEqual(types);
    });
  });

  describe('findById', () => {
    it('returns application by id for actor', async () => {
      const app = { idApplication: 'app-1', name: 'App 1' };
      applicationsService.findByIdForActor.mockResolvedValue(app as any);

      const result = await controller.findById('app-1', actor);

      expect(applicationsService.findByIdForActor).toHaveBeenCalledWith('app-1', actor);
      expect(result).toEqual(app);
    });
  });

  describe('publicFindById', () => {
    it('returns application by id without guards', async () => {
      const app = { idApplication: 'app-1', name: 'App 1' };
      applicationsService.findById.mockResolvedValue(app as any);

      const result = await controller.publicFindById('app-1');

      expect(applicationsService.findById).toHaveBeenCalledWith('app-1');
      expect(result).toEqual(app);
    });
  });

  describe('update', () => {
    it('updates an application', async () => {
      const dto = { name: 'Updated App' } as any;
      const updated = { idApplication: 'app-1', name: 'Updated App' };
      applicationsService.updateForActor.mockResolvedValue(updated as any);

      const result = await controller.update('app-1', dto, actor);

      expect(applicationsService.updateForActor).toHaveBeenCalledWith('app-1', dto, actor);
      expect(result).toEqual(updated);
    });
  });

  describe('delete', () => {
    it('deletes an application', async () => {
      applicationsService.deleteForActor.mockResolvedValue(undefined as any);

      await controller.delete('app-1', actor);

      expect(applicationsService.deleteForActor).toHaveBeenCalledWith('app-1', actor);
    });
  });
});
