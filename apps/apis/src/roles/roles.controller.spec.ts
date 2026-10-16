import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { RolesController } from './roles.controller';
import type { RolesService } from './roles.service';
import type { ApplicationsService } from '../applications/applications.service';

describe('RolesController', () => {
  let rolesService: jest.Mocked<RolesService>;
  let appService: jest.Mocked<ApplicationsService>;
  let controller: RolesController;
  const actor = { type: 'developer', id: 'dev-1', roles: [] } as any;

  beforeEach(() => {
    rolesService = {
      findUserRolesInTenant: jest.fn(),
      createRole: jest.fn(),
      findAllRolesInTenant: jest.fn(),
      findRolesByApplication: jest.fn(),
      assignRole: jest.fn(),
      delete: jest.fn(),
      getRolesForUser: jest.fn(),
    } as any;
    appService = {
      assertOwnedByActor: jest.fn(),
      assertBelongsToTenant: jest.fn(),
    } as any;
    controller = new RolesController(rolesService, appService);
  });

  describe('findUserRoles', () => {
    it('returns roles for a user in a tenant', async () => {
      const roles = [{ idRole: 'r1', name: 'admin' }];
      rolesService.findUserRolesInTenant.mockResolvedValue(roles as any);

      const result = await controller.findUserRoles('user-1', 'tenant-1');

      expect(rolesService.findUserRolesInTenant).toHaveBeenCalledWith('user-1', 'tenant-1');
      expect(result).toEqual(roles);
    });
  });

  describe('create', () => {
    it('asserts ownership and creates role', async () => {
      appService.assertOwnedByActor.mockResolvedValue('tenant-1' as any);
      const dto = { idTenant: 'tenant-1', name: 'editor', description: 'Editor role' };
      const role = { idRole: 'r1', name: 'editor' };
      rolesService.createRole.mockResolvedValue(role as any);

      const result = await controller.create('app-1', dto as any, actor);

      expect(appService.assertOwnedByActor).toHaveBeenCalledWith('app-1', actor);
      expect(rolesService.createRole).toHaveBeenCalledWith('app-1', dto, actor);
      expect(result).toEqual(role);
    });
  });

  describe('findAllRolesInTenant', () => {
    it('returns roles filtered by search', async () => {
      const roles = [{ idRole: 'r1', name: 'admin' }];
      rolesService.findAllRolesInTenant.mockResolvedValue(roles as any);

      const result = await controller.findAllRolesInTenant('tenant-1', 'admin');

      expect(rolesService.findAllRolesInTenant).toHaveBeenCalledWith('tenant-1', 'admin');
      expect(result).toEqual(roles);
    });

    it('passes undefined search when not provided', async () => {
      rolesService.findAllRolesInTenant.mockResolvedValue([] as any);

      await controller.findAllRolesInTenant('tenant-1', undefined);

      expect(rolesService.findAllRolesInTenant).toHaveBeenCalledWith('tenant-1', undefined);
    });
  });

  describe('findAllRolesInApp', () => {
    it('asserts tenant and returns roles by application', async () => {
      const roles = [{ idRole: 'r1', name: 'admin' }];
      appService.assertBelongsToTenant.mockResolvedValue(undefined as any);
      rolesService.findRolesByApplication.mockResolvedValue(roles as any);

      const result = await controller.findAllRolesInApp('app-1', 'tenant-1');

      expect(appService.assertBelongsToTenant).toHaveBeenCalledWith('app-1', 'tenant-1');
      expect(rolesService.findRolesByApplication).toHaveBeenCalledWith('app-1', 'tenant-1');
      expect(result).toEqual(roles);
    });
  });

  describe('assign', () => {
    it('asserts tenant and assigns role to user', async () => {
      appService.assertBelongsToTenant.mockResolvedValue(undefined as any);
      rolesService.assignRole.mockResolvedValue({ message: 'Role set successfuly.' } as any);
      const dto = { idRole: 'r1' };

      const result = await controller.assign('app-1', 'user-1', 'tenant-1', dto as any, actor);

      expect(appService.assertBelongsToTenant).toHaveBeenCalledWith('app-1', 'tenant-1');
      expect(rolesService.assignRole).toHaveBeenCalledWith('app-1', 'tenant-1', 'user-1', 'r1', actor);
      expect(result).toEqual({ message: 'Role set successfuly.' });
    });
  });

  describe('delete', () => {
    it('asserts tenant and deletes role', async () => {
      appService.assertBelongsToTenant.mockResolvedValue(undefined as any);
      rolesService.delete.mockResolvedValue(undefined as any);

      await controller.delete('app-1', 'r1', 'tenant-1');

      expect(appService.assertBelongsToTenant).toHaveBeenCalledWith('app-1', 'tenant-1');
      expect(rolesService.delete).toHaveBeenCalledWith('r1', 'app-1');
    });
  });
});
