import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { UsersController } from './users.controller';
import type { UsersService } from './users.service';
import type { DevelopersService } from './developers/developers.service';
import type { RolesService } from '../roles/roles.service';
import type { CredentialsService } from '../credentials/credentials.service';
import type { UsersApplicationService } from '../users-application/users-application.service';
import type { EmailVerificationService } from '../mail-verification/email-verification.service';
import type { PasswordResetService } from '../password-reset/password-reset.service';
import type { ApplicationsService } from '../applications/applications.service';
import type { TenantsService } from '../tenants/tenants.service';
import type { HydraAdminService } from '../hydra/hydra-admin.service';
import type { Request } from 'express';

describe('UsersController', () => {
  let usersService: jest.Mocked<UsersService>;
  let devService: jest.Mocked<DevelopersService>;
  let rolesService: jest.Mocked<RolesService>;
  let credentialsService: jest.Mocked<CredentialsService>;
  let usersAppService: jest.Mocked<UsersApplicationService>;
  let emailVerificationService: jest.Mocked<EmailVerificationService>;
  let passwordResetService: jest.Mocked<PasswordResetService>;
  let appService: jest.Mocked<ApplicationsService>;
  let tenantService: jest.Mocked<TenantsService>;
  let hydraPublic: jest.Mocked<HydraAdminService>;
  let controller: UsersController;

  const devActor = { type: 'developer', id: 'dev-1', roles: [] } as any;
  const userActor = { type: 'user', id: 'user-1', roles: [] } as any;

  beforeEach(() => {
    usersService = {
      findById: jest.fn(),
      create: jest.fn(),
      updateForActor: jest.fn(),
      deleteForActor: jest.fn(),
      findAllInTenant: jest.fn(),
      findByIdForActor: jest.fn(),
    } as any;
    devService = {
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      findByEmail: jest.fn(),
    } as any;
    rolesService = {
      getRolesForUser: jest.fn(),
    } as any;
    credentialsService = {
      setDevPassword: jest.fn(),
      setUserPassword: jest.fn(),
    } as any;
    usersAppService = {
      create: jest.fn(),
    } as any;
    emailVerificationService = {
      sendConfirmationEmail: jest.fn(),
      confirmAndGetRedirectUrl: jest.fn(),
    } as any;
    passwordResetService = {
      requestReset: jest.fn(),
      resetPassword: jest.fn(),
    } as any;
    appService = {
      findByClientId: jest.fn(),
      assertOwnedByActor: jest.fn(),
      findByIdForActor: jest.fn(),
    } as any;
    tenantService = {
      findById: jest.fn(),
    } as any;
    hydraPublic = {
      getLoginRequest: jest.fn(),
    } as any;

    controller = new UsersController(
      hydraPublic,
      credentialsService,
      usersService,
      devService,
      rolesService,
      usersAppService,
      emailVerificationService,
      passwordResetService,
      appService,
      tenantService,
    );
  });

  describe('getCurrentIdentity', () => {
    it('returns developer identity when identityType is developer', async () => {
      const dev = { idDeveloper: 'dev-1', email: 'dev@test.com', name: 'Doe', firstName: 'John' };
      devService.findById.mockResolvedValue(dev as any);
      const req = { user: { idUser: 'dev-1', identityType: 'developer', clientId: 'client-1' } } as unknown as Request;

      const result = await controller.getCurrentIdentity(req);

      expect(devService.findById).toHaveBeenCalledWith('dev-1');
      expect(result).toMatchObject({ type: 'developer', id: 'dev-1', email: 'dev@test.com' });
    });

    it('returns user identity with roles when identityType is user', async () => {
      const user = { idUser: 'user-1', email: 'user@test.com', name: 'Doe', firstName: 'Jane' };
      usersService.findById.mockResolvedValue(user as any);
      rolesService.getRolesForUser.mockResolvedValue(['admin'] as any);
      const req = { user: { idUser: 'user-1', identityType: 'user', clientId: 'client-1' } } as unknown as Request;

      const result = await controller.getCurrentIdentity(req);

      expect(usersService.findById).toHaveBeenCalledWith('user-1');
      expect(rolesService.getRolesForUser).toHaveBeenCalledWith('user-1', 'client-1');
      expect(result).toMatchObject({ type: 'user', id: 'user-1', roles: ['admin'] });
    });

    it('throws when developer not found', async () => {
      devService.findById.mockResolvedValue(null as any);
      const req = { user: { idUser: 'unknown', identityType: 'developer', clientId: 'c' } } as unknown as Request;

      await expect(controller.getCurrentIdentity(req)).rejects.toThrow('Developer not found.');
    });

    it('throws when user not found', async () => {
      usersService.findById.mockResolvedValue(null as any);
      const req = { user: { idUser: 'unknown', identityType: 'user', clientId: 'c' } } as unknown as Request;

      await expect(controller.getCurrentIdentity(req)).rejects.toThrow('User not found.');
    });
  });

  describe('requestReset', () => {
    it('calls passwordResetService.requestReset', async () => {
      passwordResetService.requestReset.mockResolvedValue(undefined as any);

      await controller.requestReset({ email: 'dev@test.com' } as any);

      expect(passwordResetService.requestReset).toHaveBeenCalledWith('dev@test.com');
    });
  });

  describe('resetPassword', () => {
    it('resets password and returns success message', async () => {
      passwordResetService.resetPassword.mockResolvedValue(undefined as any);

      const result = await controller.resetPassword({ token: 'tok', password: 'newpass' } as any);

      expect(passwordResetService.resetPassword).toHaveBeenCalledWith('tok', 'newpass');
      expect(result).toEqual({ message: 'Password reset successful' });
    });
  });

  describe('verifyEmail', () => {
    it('returns redirect url', async () => {
      emailVerificationService.confirmAndGetRedirectUrl.mockResolvedValue('https://front.com/dashboard');

      const result = await controller.verifyEmail('token-123');

      expect(emailVerificationService.confirmAndGetRedirectUrl).toHaveBeenCalledWith('token-123');
      expect(result).toEqual({ url: 'https://front.com/dashboard' });
    });
  });

  describe('createDev', () => {
    it('creates developer, sets password, sends confirmation email', async () => {
      const dto = { email: 'new@test.com', password: 'pass', firstName: 'John', name: 'Doe' } as any;
      const dev = { idDeveloper: 'dev-new', email: 'new@test.com', firstName: 'John', name: 'Doe' };
      devService.create.mockResolvedValue(dev as any);
      credentialsService.setDevPassword.mockResolvedValue(undefined as any);
      emailVerificationService.sendConfirmationEmail.mockResolvedValue(undefined as any);

      const result = await controller.createDev(dto);

      expect(devService.create).toHaveBeenCalledWith(dto);
      expect(credentialsService.setDevPassword).toHaveBeenCalledWith('dev-new', 'pass');
      expect(emailVerificationService.sendConfirmationEmail).toHaveBeenCalledWith(expect.objectContaining({ kind: 'developer', id: 'dev-new' }));
      expect(result).toMatchObject(dev);
    });
  });

  describe('updateDev', () => {
    it('throws when editing another developer', async () => {
      const otherActor = { type: 'developer', id: 'dev-2', roles: [] } as any;
      await expect(controller.updateDev('dev-1', { name: 'X' } as any, otherActor))
        .rejects.toThrow('Cannot edit another developer.');
    });

    it('updates own developer profile', async () => {
      devService.update.mockResolvedValue({ idDeveloper: 'dev-1', name: 'Updated' } as any);

      const result = await controller.updateDev('dev-1', { name: 'Updated' } as any, devActor);

      expect(devService.update).toHaveBeenCalledWith('dev-1', { name: 'Updated' }, devActor);
      expect(result).toMatchObject({ idDeveloper: 'dev-1' });
    });
  });

  describe('createEndUser', () => {
    it('creates user with challenge validation', async () => {
      const dto = { email: 'user@test.com', password: 'pass', firstName: 'Jane', name: 'Doe' } as any;
      hydraPublic.getLoginRequest.mockResolvedValue({ client: { client_id: 'user-client' } } as any);
      appService.findByClientId.mockResolvedValue({ idApplication: 'app-1', idTenant: 'tenant-1' } as any);
      tenantService.findById.mockResolvedValue({ idTenant: 'tenant-1' } as any);
      usersService.create.mockResolvedValue({ idUser: 'user-1', email: 'user@test.com' } as any);
      credentialsService.setUserPassword.mockResolvedValue(undefined as any);
      usersAppService.create.mockResolvedValue({} as any);

      const result = await controller.createEndUser('challenge-123', dto);

      expect(hydraPublic.getLoginRequest).toHaveBeenCalledWith('challenge-123');
      expect(appService.findByClientId).toHaveBeenCalledWith('user-client');
      expect(usersService.create).toHaveBeenCalled();
      expect(credentialsService.setUserPassword).toHaveBeenCalled();
      expect(usersAppService.create).toHaveBeenCalled();
      expect(result).toMatchObject({ idUser: 'user-1' });
    });

    it('throws BadRequestException for invalid challenge', async () => {
      hydraPublic.getLoginRequest.mockRejectedValue(new Error('invalid'));
      const dto = { email: 'user@test.com', password: 'pass' } as any;

      await expect(controller.createEndUser('bad-challenge', dto)).rejects.toThrow('Invalid or expired login challenge.');
    });
  });

  describe('createEndUserFromUI', () => {
    it('asserts ownership and creates user from UI', async () => {
      const dto = { email: 'user2@test.com', password: 'pass' } as any;
      appService.assertOwnedByActor.mockResolvedValue('tenant-1' as any);
      usersService.create.mockResolvedValue({ idUser: 'user-2' } as any);
      credentialsService.setUserPassword.mockResolvedValue(undefined as any);
      usersAppService.create.mockResolvedValue({} as any);

      const result = await controller.createEndUserFromUI('app-1', dto, devActor);

      expect(appService.assertOwnedByActor).toHaveBeenCalledWith('app-1', devActor);
      expect(usersService.create).toHaveBeenCalled();
      expect(credentialsService.setUserPassword).toHaveBeenCalled();
      expect(usersAppService.create).toHaveBeenCalled();
      expect(result).toMatchObject({ idUser: 'user-2' });
    });
  });

  describe('findAll', () => {
    it('returns paginated users in tenant', async () => {
      const users = [{ idUser: 'u1', email: 'u1@test.com' }];
      usersService.findAllInTenant.mockResolvedValue(users as any);

      const result = await controller.findAll('tenant-1');

      expect(usersService.findAllInTenant).toHaveBeenCalledWith('tenant-1');
      expect(result).toEqual(users);
    });
  });

  describe('findById', () => {
    it('returns user by id for actor', async () => {
      const user = { idUser: 'user-1', email: 'user@test.com' };
      usersService.findByIdForActor.mockResolvedValue(user as any);

      const result = await controller.findById('user-1', devActor);

      expect(usersService.findByIdForActor).toHaveBeenCalledWith('user-1', devActor);
      expect(result).toEqual(user);
    });
  });

  describe('update', () => {
    it('updates user for actor', async () => {
      const dto = { name: 'Updated' } as any;
      usersService.updateForActor.mockResolvedValue({ idUser: 'user-1', name: 'Updated' } as any);

      const result = await controller.update('user-1', dto, devActor);

      expect(usersService.updateForActor).toHaveBeenCalledWith('user-1', dto, devActor);
      expect(result).toMatchObject({ idUser: 'user-1' });
    });
  });

  describe('delete', () => {
    it('deletes user for actor', async () => {
      usersService.deleteForActor.mockResolvedValue(undefined as any);

      await controller.delete('user-1', devActor);

      expect(usersService.deleteForActor).toHaveBeenCalledWith('user-1', devActor);
    });
  });
});
