import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { TenantsController } from './tenants.controller';
import type { TenantsService } from './tenants.service';
import type { ApplicationsService } from '../applications/applications.service';
import type { UsersService } from '../users/users.service';
import type { DevelopersTenantService } from '../tenant-developers/developers-tenant.service';

describe('TenantsController', () => {
  let tenantsService: jest.Mocked<TenantsService>;
  let appService: jest.Mocked<ApplicationsService>;
  let userService: jest.Mocked<UsersService>;
  let devTenantService: jest.Mocked<DevelopersTenantService>;
  let controller: TenantsController;
  const actor = { type: 'developer', id: 'dev-1', roles: [] } as any;

  beforeEach(() => {
    tenantsService = {
      create: jest.fn(),
      findAllForActor: jest.fn(),
      setCurrent: jest.fn(),
      getCurrent: jest.fn(),
      findAllDevTenants: jest.fn(),
      findAllEnvironment: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    } as any;
    appService = {
      findAllByIdTenant: jest.fn(),
    } as any;
    userService = {
      findAllInTenant: jest.fn(),
    } as any;
    devTenantService = {
      create: jest.fn(),
    } as any;
    controller = new TenantsController(tenantsService, appService, userService, devTenantService);
  });

  describe('create', () => {
    it('throws for non-developer actor', async () => {
      const userActor = { type: 'user', id: 'user-1', roles: [] } as any;
      await expect(controller.create({ name: 'T', idDev: 'user-1' } as any, userActor))
        .rejects.toThrow('Only developers can create a tenant.');
    });

    it('throws when creating tenant for another developer', async () => {
      await expect(controller.create({ name: 'T', idDev: 'dev-2' } as any, actor))
        .rejects.toThrow('Cannot create a tenant on behalf of another developer.');
    });

    it('creates tenant, links developer, and sets current', async () => {
      const dto = { name: 'New Tenant', idDev: 'dev-1' } as any;
      const tenant = { idTenant: 't-1', name: 'New Tenant' };
      tenantsService.create.mockResolvedValue(tenant as any);
      devTenantService.create.mockResolvedValue({} as any);
      tenantsService.setCurrent.mockResolvedValue(tenant as any);

      const result = await controller.create(dto, actor);

      expect(tenantsService.create).toHaveBeenCalledWith(dto);
      expect(devTenantService.create).toHaveBeenCalledWith({ idDeveloper: 'dev-1', idTenant: 't-1' });
      expect(tenantsService.setCurrent).toHaveBeenCalledWith('t-1', actor.id);
      expect(result).toMatchObject(tenant);
    });
  });

  describe('findAll', () => {
    it('returns paginated tenants with bounded params', async () => {
      tenantsService.findAllForActor.mockResolvedValue({ items: [], page: 1, limit: 20, total: 0 } as any);

      const result = await controller.findAll(actor, '2', '50', 'search-term');

      expect(tenantsService.findAllForActor).toHaveBeenCalledWith(actor, 2, 50, 'search-term');
      expect(result).toMatchObject({ items: [], page: 1, limit: 20, total: 0 });
    });

    it('uses default values when params not provided', async () => {
      tenantsService.findAllForActor.mockResolvedValue({ items: [] } as any);

      await controller.findAll(actor);

      expect(tenantsService.findAllForActor).toHaveBeenCalledWith(actor, 1, 20, undefined);
    });
  });

  describe('findAllApplications', () => {
    it('returns applications in tenant with search and type filter', async () => {
      const apps = [{ idApplication: 'a1', name: 'App' }];
      appService.findAllByIdTenant.mockResolvedValue(apps as any);

      const result = await controller.findAllApplications('t-1', 'App', 'type-1');

      expect(appService.findAllByIdTenant).toHaveBeenCalledWith('t-1', { search: 'App', idApplicationType: 'type-1' });
      expect(result).toEqual(apps);
    });

    it('slices search to 100 chars', async () => {
      appService.findAllByIdTenant.mockResolvedValue([] as any);
      const longSearch = 'x'.repeat(150);

      await controller.findAllApplications('t-1', longSearch, undefined);

      expect(appService.findAllByIdTenant).toHaveBeenCalledWith('t-1', { search: 'x'.repeat(100), idApplicationType: undefined });
    });
  });

  describe('findAllUsers', () => {
    it('returns users in tenant', async () => {
      const users = [{ idUser: 'u1', name: 'User' }];
      userService.findAllInTenant.mockResolvedValue(users as any);

      const result = await controller.findAllUsers('t-1', 'User');

      expect(userService.findAllInTenant).toHaveBeenCalledWith('t-1', 'User');
      expect(result).toEqual(users);
    });

    it('slices search to 100 chars', async () => {
      userService.findAllInTenant.mockResolvedValue([] as any);
      const longSearch = 'x'.repeat(150);

      await controller.findAllUsers('t-1', longSearch);

      expect(userService.findAllInTenant).toHaveBeenCalledWith('t-1', 'x'.repeat(100));
    });
  });

  describe('setCurrentTenant', () => {
    it('sets the current tenant', async () => {
      const tenant = { idTenant: 't-1', isCurrent: true };
      tenantsService.setCurrent.mockResolvedValue(tenant as any);

      const result = await controller.setCurrentTenant('t-1', actor);

      expect(tenantsService.setCurrent).toHaveBeenCalledWith('t-1', actor.id);
      expect(result).toEqual(tenant);
    });
  });

  describe('getCurrentTenant', () => {
    it('throws when reading another developer current tenant', async () => {
      await expect(controller.getCurrentTenant('dev-2', actor))
        .rejects.toThrow('Cannot read another developer current tenant.');
    });

    it('returns current tenant for the authenticated developer', async () => {
      const tenant = { idTenant: 't-1', isCurrent: true };
      tenantsService.getCurrent.mockResolvedValue(tenant as any);

      const result = await controller.getCurrentTenant('dev-1', actor);

      expect(tenantsService.getCurrent).toHaveBeenCalledWith('dev-1');
      expect(result).toEqual(tenant);
    });
  });

  describe('findAllDevTenants', () => {
    it('throws when reading another developer tenants', async () => {
      await expect(controller.findAllDevTenants('dev-2', actor))
        .rejects.toThrow('Cannot read another developer current tenant.');
    });

    it('returns all tenants for the authenticated developer', async () => {
      const tenants = [{ idTenant: 't-1' }];
      tenantsService.findAllDevTenants.mockResolvedValue(tenants as any);

      const result = await controller.findAllDevTenants('dev-1', actor);

      expect(tenantsService.findAllDevTenants).toHaveBeenCalledWith('dev-1', undefined);
      expect(result).toEqual(tenants);
    });
  });

  describe('findAllEnvironments', () => {
    it('returns all environments', async () => {
      const envs = [{ idEnvironment: 'e1', name: 'production' }];
      tenantsService.findAllEnvironment.mockResolvedValue(envs as any);

      const result = await controller.findAllEnvironments();

      expect(tenantsService.findAllEnvironment).toHaveBeenCalled();
      expect(result).toEqual(envs);
    });
  });

  describe('findById', () => {
    it('returns tenant by id', async () => {
      const tenant = { idTenant: 't-1', name: 'Tenant' };
      tenantsService.findById.mockResolvedValue(tenant as any);

      const result = await controller.findById('t-1');

      expect(tenantsService.findById).toHaveBeenCalledWith('t-1');
      expect(result).toEqual(tenant);
    });
  });

  describe('update', () => {
    it('updates a tenant', async () => {
      const dto = { name: 'Updated' } as any;
      tenantsService.update.mockResolvedValue({ idTenant: 't-1', name: 'Updated' } as any);

      const result = await controller.update('t-1', dto, actor);

      expect(tenantsService.update).toHaveBeenCalledWith('t-1', dto, actor);
      expect(result).toMatchObject({ idTenant: 't-1' });
    });
  });

  describe('delete', () => {
    it('deletes a tenant', async () => {
      tenantsService.delete.mockResolvedValue(undefined as any);

      await controller.delete('t-1', actor);

      expect(tenantsService.delete).toHaveBeenCalledWith('t-1', actor);
    });
  });
});
