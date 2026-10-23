import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { ConsentController } from './consent.controller';
import type { HydraAdminService } from '../hydra/hydra-admin.service';
import type { RolesService } from '../roles/roles.service';
import type { UsersService } from '../users/users.service';
import type { DevelopersService } from '../users/developers/developers.service';
import type { LogsService } from '../logs/logs.service';
import type { Response } from 'express';

describe('ConsentController', () => {
  let hydraDeveloper: jest.Mocked<HydraAdminService>;
  let hydraPublic: jest.Mocked<HydraAdminService>;
  let rolesService: jest.Mocked<RolesService>;
  let userService: jest.Mocked<UsersService>;
  let devService: jest.Mocked<DevelopersService>;
  let logsService: jest.Mocked<LogsService>;
  let controller: ConsentController;

  beforeEach(() => {
    hydraDeveloper = {
      getConsentRequest: jest.fn(),
      acceptConsentRequest: jest.fn(),
      getLoginRequest: jest.fn(),
      acceptLoginRequest: jest.fn(),
      getLogoutRequest: jest.fn(),
      acceptLogoutRequest: jest.fn(),
      revokeToken: jest.fn(),
      refreshToken: jest.fn(),
      exchangeCode: jest.fn(),
      buildAuthorizeUrl: jest.fn(),
      introspectToken: jest.fn(),
      createOAuthClient: jest.fn(),
      deleteOAuthClient: jest.fn(),
      rejectLoginRequest: jest.fn(),
    } as any;

    hydraPublic = { ...hydraDeveloper } as any;

    rolesService = {
      getRolesForUser: jest.fn(),
      findUserRolesInTenant: jest.fn(),
      createRole: jest.fn(),
      findAllRolesInTenant: jest.fn(),
      findRolesByApplication: jest.fn(),
      assignRole: jest.fn(),
      delete: jest.fn(),
    } as any;

    userService = {
      findById: jest.fn(),
      findByIdInTenant: jest.fn(),
      create: jest.fn(),
      updateForActor: jest.fn(),
      deleteForActor: jest.fn(),
      findAllInTenant: jest.fn(),
      findByIdForActor: jest.fn(),
    } as any;

    devService = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    } as any;

    logsService = {
      record: jest.fn(() => Promise.resolve()),
    } as any;

    controller = new ConsentController(
      hydraDeveloper,
      hydraPublic,
      rolesService,
      userService,
      devService,
      logsService,
    );
  });

  describe('handleGetConsent - developer', () => {
    it('grants consent with developer claims and redirects', async () => {
      hydraDeveloper.getConsentRequest.mockResolvedValue({
        challenge: 'ch',
        skip: false,
        subject: 'dev-1',
        requested_scope: ['openid', 'email'],
        client: { client_id: 'dev-client' },
        context: { identityType: 'developer', idTenant: 'tenant-1' },
      } as any);
      devService.findById.mockResolvedValue({
        idDeveloper: 'dev-1',
        email: 'dev@test.com',
        name: 'Doe',
        firstName: 'John',
      } as any);
      hydraDeveloper.acceptConsentRequest.mockResolvedValue({ redirect_to: 'https://hydra/cb' } as any);
      const res = { redirect: jest.fn() } as unknown as Response;

      await controller.getConsentDeveloper('ch', res);

      expect(devService.findById).toHaveBeenCalledWith('dev-1');
      expect(hydraDeveloper.acceptConsentRequest).toHaveBeenCalledWith(
        'ch',
        ['openid', 'email'],
        expect.objectContaining({ identityType: 'developer', email: 'dev@test.com' }),
        expect.objectContaining({ identityType: 'developer' }),
      );
      expect(logsService.record).toHaveBeenCalledWith(expect.objectContaining({ status: 'SUCCESS', entityType: 'developers' }));
      expect(res.redirect).toHaveBeenCalledWith('https://hydra/cb');
    });

    it('throws when developer not found', async () => {
      hydraDeveloper.getConsentRequest.mockResolvedValue({
        challenge: 'ch',
        skip: false,
        subject: 'unknown',
        requested_scope: ['openid'],
        client: { client_id: 'dev-client' },
        context: { identityType: 'developer', idTenant: 'tenant-1' },
      } as any);
      devService.findById.mockResolvedValue(null as any);
      const res = { redirect: jest.fn() } as unknown as Response;

      await expect(controller.getConsentDeveloper('ch', res)).rejects.toThrow('Developer not found.');
      expect(logsService.record).toHaveBeenCalledWith(expect.objectContaining({ status: 'FAILURE' }));
    });
  });

  describe('handleGetConsent - user', () => {
    it('throws when idTenant is missing', async () => {
      hydraPublic.getConsentRequest.mockResolvedValue({
        challenge: 'ch',
        skip: false,
        subject: 'user-1',
        requested_scope: ['openid'],
        client: { client_id: 'user-client' },
        context: { identityType: 'user' },
      } as any);
      const res = { redirect: jest.fn() } as unknown as Response;

      await expect(controller.getConsentPublic('ch', res)).rejects.toThrow('Missing tenant context.');
    });

    it('throws when user not found', async () => {
      hydraPublic.getConsentRequest.mockResolvedValue({
        challenge: 'ch',
        skip: false,
        subject: 'unknown',
        requested_scope: ['openid'],
        client: { client_id: 'user-client' },
        context: { identityType: 'user', idTenant: 'tenant-1' },
      } as any);
      rolesService.getRolesForUser.mockResolvedValue([]);
      userService.findByIdInTenant.mockResolvedValue(null as any);
      const res = { redirect: jest.fn() } as unknown as Response;

      await expect(controller.getConsentPublic('ch', res)).rejects.toThrow('User not found.');
      expect(logsService.record).toHaveBeenCalledWith(expect.objectContaining({ status: 'FAILURE' }));
    });

    it('grants consent with user claims and redirects', async () => {
      hydraPublic.getConsentRequest.mockResolvedValue({
        challenge: 'ch',
        skip: false,
        subject: 'user-1',
        requested_scope: ['openid', 'email'],
        client: { client_id: 'user-client' },
        context: { identityType: 'user', idTenant: 'tenant-1' },
      } as any);
      rolesService.getRolesForUser.mockResolvedValue(['admin']);
      userService.findByIdInTenant.mockResolvedValue({
        idUser: 'user-1',
        email: 'user@test.com',
        name: 'Doe',
        firstName: 'Jane',
      } as any);
      hydraPublic.acceptConsentRequest.mockResolvedValue({ redirect_to: 'https://hydra/cb' } as any);
      const res = { redirect: jest.fn() } as unknown as Response;

      await controller.getConsentPublic('ch', res);

      expect(rolesService.getRolesForUser).toHaveBeenCalledWith('user-1', 'user-client');
      expect(userService.findByIdInTenant).toHaveBeenCalledWith('user-1', 'tenant-1');
      expect(hydraPublic.acceptConsentRequest).toHaveBeenCalledWith(
        'ch',
        ['openid', 'email'],
        expect.objectContaining({ identityType: 'user', idTenant: 'tenant-1', roles: ['admin'] }),
        expect.objectContaining({ identityType: 'user', idTenant: 'tenant-1', roles: ['admin'] }),
      );
      expect(logsService.record).toHaveBeenCalledWith(expect.objectContaining({ status: 'SUCCESS', entityType: 'users' }));
      expect(res.redirect).toHaveBeenCalledWith('https://hydra/cb');
    });
  });
});
