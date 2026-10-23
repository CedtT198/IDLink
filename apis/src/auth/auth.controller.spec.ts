import { describe, expect, it, jest, beforeEach, afterAll } from '@jest/globals';
import { AuthController, resolveIdentityType } from './auth.controller';

import type { HydraAdminService } from '../hydra/hydra-admin.service';
import type { CredentialsService } from '../credentials/credentials.service';
import type { UsersConnectionService } from '../connections/end-users/users-connection.service';
import type { DevelopersConnectionService } from '../connections/developers/developers-connection.service';
import type { ApplicationsService } from '../applications/applications.service';
import type { UsersService } from '../users/users.service';
import type { DevelopersService } from '../users/developers/developers.service';
import type { LogsService } from '../logs/logs.service';
import type { SessionStoreService } from './redis/session-store.service';
import type { Request, Response } from 'express';

// Mock PKCE so we control the code challenge output
jest.mock('../utils/PKCE', () => ({
  generateCodeChallenge: jest.fn((verifier: string) => Promise.resolve(`challenge-for:${verifier}`)),
}));

describe('resolveIdentityType', () => {
  const ORIGINAL_ENV = process.env.HYDRA_DEVELOPER_CLIENT_ID;

  beforeEach(() => {
    process.env.HYDRA_DEVELOPER_CLIENT_ID = 'dev-client';
  });

  afterAll(() => {
    process.env.HYDRA_DEVELOPER_CLIENT_ID = ORIGINAL_ENV;
  });

  it('returns developer when clientId matches HYDRA_DEVELOPER_CLIENT_ID', () => {
    expect(resolveIdentityType('dev-client')).toBe('developer');
  });

  it('returns user for any other clientId', () => {
    expect(resolveIdentityType('other-client')).toBe('user');
  });
});

describe('AuthController', () => {
  let hydraDeveloper: jest.Mocked<HydraAdminService>;
  let hydraPublic: jest.Mocked<HydraAdminService>;
  let credentialsService: jest.Mocked<CredentialsService>;
  let userConnService: jest.Mocked<UsersConnectionService>;
  let devConnService: jest.Mocked<DevelopersConnectionService>;
  let appService: jest.Mocked<ApplicationsService>;
  let userService: jest.Mocked<UsersService>;
  let devService: jest.Mocked<DevelopersService>;
  let logsService: jest.Mocked<LogsService>;
  let sessionStore: jest.Mocked<SessionStoreService>;
  let controller: AuthController;

  beforeEach(() => {
    process.env.HYDRA_DEVELOPER_CLIENT_ID = 'dev-client';

    hydraDeveloper = {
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
      getConsentRequest: jest.fn(),
      acceptConsentRequest: jest.fn(),
    } as any;

    hydraPublic = {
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
      getConsentRequest: jest.fn(),
      acceptConsentRequest: jest.fn(),
    } as any;

    credentialsService = {
      validateDevCredentials: jest.fn(),
      validateUserCredentials: jest.fn(),
      setDevPassword: jest.fn(),
      setUserPassword: jest.fn(),
    } as any;

    userConnService = {
      link: jest.fn(),
      unlink: jest.fn(),
      findAllByIdUser: jest.fn(),
      findOrCreateUserConnection: jest.fn(),
    } as any;

    devConnService = {
      link: jest.fn(),
      unlink: jest.fn(),
      findAllByIdDev: jest.fn(),
      findOrCreateDeveloperConnection: jest.fn(),
    } as any;

    appService = {
      validateApp: jest.fn(),
      findByClientId: jest.fn(),
      findById: jest.fn(),
      findByIdForActor: jest.fn(),
      findTenantIdByHydraClientId: jest.fn(),
      assertOwnedByActor: jest.fn(),
      assertBelongsToTenant: jest.fn(),
      assertExistsAndActive: jest.fn(),
      create: jest.fn(),
      findAllByIdTenant: jest.fn(),
      updateForActor: jest.fn(),
      deleteForActor: jest.fn(),
    } as any;

    userService = {
      findById: jest.fn(),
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

    sessionStore = {
      get: jest.fn(),
      getAndDelete: jest.fn(),
      set: jest.fn(),
      delete: jest.fn(),
    } as any;

    controller = new AuthController(
      hydraDeveloper,
      hydraPublic,
      credentialsService,
      userConnService,
      devConnService,
      {} as any,
      appService,
      userService,
      devService,
      logsService,
      sessionStore,
    );
  });

  // handleGetLogin
  describe('handleGetLogin', () => {
    it('redirects to error when no session cookie is present', async () => {
      hydraDeveloper.getLoginRequest.mockResolvedValue({
        challenge: 'https://hydra/login?challenge=abc',
        skip: false,
        subject: '',
        client: { client_id: 'dev-client', client_name: 'App' },
      } as any);
      const req = { cookies: {} } as Request;
      const res = { redirect: jest.fn() } as unknown as Response;

      await controller.getLoginDeveloper('ch', req, res);
      expect(res.redirect).toHaveBeenCalledWith(expect.stringContaining('missing_session'));
    });

    it('redirects to error when session is not found in store', async () => {
      hydraDeveloper.getLoginRequest.mockResolvedValue({
        challenge: 'https://hydra/login?challenge=abc',
        skip: false,
        subject: '',
        client: { client_id: 'dev-client', client_name: 'App' },
      } as any);
      sessionStore.get.mockResolvedValue(null);
      const req = { cookies: { idlink_session: 'sess-1' } } as unknown as Request;
      const res = { redirect: jest.fn() } as unknown as Response;

      await controller.getLoginDeveloper('ch', req, res);
      expect(res.redirect).toHaveBeenCalledWith(expect.stringContaining('session_expired'));
    });

    it('redirects to dashboard front for developer when skip is false', async () => {
      hydraDeveloper.getLoginRequest.mockResolvedValue({
        challenge: 'https://hydra/login?challenge=abc',
        skip: false,
        subject: '',
        client: { client_id: 'dev-client', client_name: 'My App' },
      } as any);
      sessionStore.get.mockResolvedValue({ clientId: 'dev-client' });
      const req = { cookies: { idlink_session: 'sess-1' } } as unknown as Request;
      const res = { redirect: jest.fn() } as unknown as Response;

      await controller.getLoginDeveloper('ch', req, res);
      expect(res.redirect).toHaveBeenCalledWith(expect.stringContaining('/auth?'));
      expect(res.redirect).toHaveBeenCalledWith(expect.stringContaining('login_challenge='));
    });

    it('accepts login and redirects when skip is true for developer', async () => {
      hydraDeveloper.getLoginRequest.mockResolvedValue({
        challenge: 'https://hydra/login?challenge=abc',
        skip: true,
        subject: 'dev-1',
        client: { client_id: 'dev-client' },
      } as any);
      sessionStore.get.mockResolvedValue({ clientId: 'dev-client' });
      devService.findById.mockResolvedValue({ idDeveloper: 'dev-1' });
      appService.findTenantIdByHydraClientId.mockResolvedValue('tenant-1');
      hydraDeveloper.acceptLoginRequest.mockResolvedValue({ redirect_to: 'https://hydra/callback' } as any);
      const req = { cookies: { idlink_session: 'sess-1' } } as unknown as Request;
      const res = { redirect: jest.fn() } as unknown as Response;

      await controller.getLoginDeveloper('ch', req, res);
      expect(hydraDeveloper.acceptLoginRequest).toHaveBeenCalledWith('ch', 'dev-1', expect.objectContaining({ context: expect.objectContaining({ identityType: 'developer', idTenant: 'tenant-1' }) }));
      expect(res.redirect).toHaveBeenCalledWith('https://hydra/callback');
    });

    it('forces re-login when skip is true but subject does not exist', async () => {
      hydraDeveloper.getLoginRequest.mockResolvedValue({
        challenge: 'https://hydra/login?challenge=abc',
        skip: true,
        subject: 'unknown',
        client: { client_id: 'dev-client' },
      } as any);
      sessionStore.get.mockResolvedValue({ clientId: 'dev-client' });
      devService.findById.mockResolvedValue(null);
      const req = { cookies: { idlink_session: 'sess-1' } } as unknown as Request;
      const res = { redirect: jest.fn() } as unknown as Response;

      await controller.getLoginDeveloper('abc', req, res);
      expect(res.redirect).toHaveBeenCalledWith(expect.stringContaining('prompt=login'));
      expect(res.redirect).toHaveBeenCalledWith(expect.stringContaining('https://hydra/login'));
    });

    it('redirects to public auth front for user when skip is false', async () => {
      hydraPublic.getLoginRequest.mockResolvedValue({
        challenge: 'https://hydra/login?challenge=abc',
        skip: false,
        subject: '',
        client: { client_id: 'user-client', client_name: 'User App' },
      } as any);
      sessionStore.get.mockResolvedValue({ clientId: 'user-client' });
      appService.findByClientId.mockResolvedValue({ idApplication: 'app-1' });
      const req = { cookies: { idlink_session: 'sess-1' } } as unknown as Request;
      const res = { redirect: jest.fn() } as unknown as Response;

      await controller.getLoginPublic('ch', req, res);
      expect(res.redirect).toHaveBeenCalledWith(expect.stringContaining('/auth?'));
      expect(res.redirect).toHaveBeenCalledWith(expect.stringContaining('id_application=app-1'));
    });
  });

  // handlePostLogin (developer)
  describe('handlePostLogin - developer', () => {
    it('validates credentials, updates dev, links connection, and returns redirect', async () => {
      const dev = { idDeveloper: 'dev-1', email: 'dev@test.com' };
      hydraDeveloper.getLoginRequest.mockResolvedValue({
        challenge: 'ch',
        client: { client_id: 'dev-client' },
      } as any);
      credentialsService.validateDevCredentials.mockResolvedValue(dev as any);
      devService.update.mockResolvedValue(dev as any);
      devConnService.link.mockResolvedValue({} as any);
      appService.findTenantIdByHydraClientId.mockResolvedValue('tenant-1');
      hydraDeveloper.acceptLoginRequest.mockResolvedValue({ redirect_to: 'https://hydra/cb' } as any);

      const result = await controller.postLoginDeveloper('ch', { email: 'dev@test.com', password: 'pass' });

      expect(credentialsService.validateDevCredentials).toHaveBeenCalledWith('dev@test.com', 'pass');
      expect(devService.update).toHaveBeenCalledWith('dev-1', expect.any(Object), expect.objectContaining({ type: 'developer', id: 'dev-1' }));
      expect(devConnService.link).toHaveBeenCalled();
      expect(hydraDeveloper.acceptLoginRequest).toHaveBeenCalledWith('ch', 'dev-1', expect.objectContaining({ context: expect.objectContaining({ identityType: 'developer' }) }));
      expect(logsService.record).toHaveBeenCalledWith(expect.objectContaining({ status: 'SUCCESS', entityType: 'developers' }));
      expect(result).toBe('https://hydra/cb');
    });
  });

  // handlePostLogin (user)
  describe('handlePostLogin - user', () => {
    it('validates credentials, updates user, links connection, and returns redirect', async () => {
      const user = { idUser: 'user-1', email: 'user@test.com' };
      hydraPublic.getLoginRequest.mockResolvedValue({
        challenge: 'ch',
        client: { client_id: 'user-client' },
      } as any);
      credentialsService.validateUserCredentials.mockResolvedValue(user as any);
      userService.updateForActor.mockResolvedValue(user as any);
      userConnService.link.mockResolvedValue({} as any);
      appService.findTenantIdByHydraClientId.mockResolvedValue('tenant-1');
      hydraPublic.acceptLoginRequest.mockResolvedValue({ redirect_to: 'https://hydra/cb' } as any);

      const result = await controller.postLoginPublic('ch', { email: 'user@test.com', password: 'pass' });

      expect(credentialsService.validateUserCredentials).toHaveBeenCalledWith('user@test.com', 'pass', 'tenant-1');
      expect(userService.updateForActor).toHaveBeenCalledWith('user-1', expect.any(Object), expect.objectContaining({ type: 'user', id: 'user-1' }));
      expect(userConnService.link).toHaveBeenCalled();
      expect(logsService.record).toHaveBeenCalledWith(expect.objectContaining({ status: 'SUCCESS', entityType: 'users' }));
      expect(result).toBe('https://hydra/cb');
    });
  });

  // token exchange
  describe('token', () => {
    it('exchanges code for tokens and sets cookie', async () => {
      sessionStore.getAndDelete.mockResolvedValue({
        clientId: 'dev-client',
        codeChallenge: 'challenge-for:verifier-abc',
        hydraTokens: { access_token: 'at', refresh_token: 'rt', id_token: 'it' },
      } as any);
      appService.findByClientId.mockResolvedValue({ idApplication: 'app-1', idTenant: 'tenant-1' } as any);
      sessionStore.delete.mockResolvedValue(undefined as any);

      const res = { cookie: jest.fn() } as unknown as Response;
      const result = await controller.token('code-123', 'verifier-abc', res);

      expect(sessionStore.getAndDelete).toHaveBeenCalledWith('code:code-123');
      expect(appService.findByClientId).toHaveBeenCalledWith('dev-client');
      expect(sessionStore.delete).toHaveBeenCalledWith('code:code-123');
      expect(res.cookie).toHaveBeenCalledWith('dev_refresh_token', 'rt', expect.objectContaining({ httpOnly: true }));
      expect(result).toMatchObject({ accessToken: 'at', idToken: 'it' });
    });

    it('throws when code is not found in session store', async () => {
      sessionStore.getAndDelete.mockResolvedValue(null as any);
      const res = { cookie: jest.fn() } as unknown as Response;

      await expect(controller.token('bad-code', 'verifier', res)).rejects.toThrow('Token exchange failed.');
    });
  });

  // revokeToken
  describe('revokeToken', () => {
    it('validates app and revokes token for developer', async () => {
      appService.validateApp.mockResolvedValue({ idApplication: 'app-1' } as any);
      hydraDeveloper.revokeToken.mockResolvedValue(undefined as any);
      const res = { clearCookie: jest.fn() } as unknown as Response;

      await controller.revokeToken({ clientId: 'dev-client', token: 'tok-1', tokenTypeHint: 'refresh_token' }, res);

      expect(appService.validateApp).toHaveBeenCalledWith('dev-client');
      expect(res.clearCookie).toHaveBeenCalledWith('dev_refresh_token', expect.any(Object));
      expect(hydraDeveloper.revokeToken).toHaveBeenCalledWith({ token: 'tok-1', tokenTypeHint: 'refresh_token' });
    });

    it('uses hydraPublic for user clientId', async () => {
      appService.validateApp.mockResolvedValue({ idApplication: 'app-1' } as any);
      hydraPublic.revokeToken.mockResolvedValue(undefined as any);
      hydraDeveloper.revokeToken.mockClear();
      const res = { clearCookie: jest.fn() } as unknown as Response;

      await controller.revokeToken({ clientId: 'user-client', token: 'tok-1' }, res);

      expect(hydraPublic.revokeToken).toHaveBeenCalled();
      expect(hydraDeveloper.revokeToken).not.toHaveBeenCalled();
    });
  });

  // handleRefreshToken
  describe('handleRefreshToken', () => {
    it('refreshes token and sets cookie', async () => {
      hydraPublic.refreshToken.mockResolvedValue({
        access_token: 'new-at',
        refresh_token: 'new-rt',
        token_type: 'Bearer',
        expires_in: 3600,
      } as any);
      const req = { cookies: { user_refresh_token: 'old-rt' } } as unknown as Request;
      const res = { cookie: jest.fn() } as unknown as Response;

      const result = await controller.refreshTokenPublic(req, res);

      expect(hydraPublic.refreshToken).toHaveBeenCalledWith('old-rt');
      expect(res.cookie).toHaveBeenCalledWith('user_refresh_token', 'new-rt', expect.objectContaining({ httpOnly: true }));
      expect(result).toMatchObject({ accessToken: 'new-at', tokenType: 'Bearer', expiresIn: 3600 });
    });

    it('throws when no refresh token cookie', async () => {
      const req = { cookies: {} } as unknown as Request;
      const res = { cookie: jest.fn() } as unknown as Response;

      await expect(controller.refreshTokenPublic(req, res)).rejects.toThrow('No refresh token.');
    });
  });

  // handleLogout
  describe('handleLogout', () => {
    it('redirects to hydra logout when no challenge', async () => {
      const req = { cookies: {} } as Request;
      const res = { redirect: jest.fn() } as unknown as Response;

      await controller.getLogoutDeveloper('', req, res);
      expect(res.redirect).toHaveBeenCalledWith(expect.stringContaining('/oauth2/sessions/logout'));
    });

    it('revokes token, clears cookie, and redirects on successful logout', async () => {
      hydraDeveloper.getLogoutRequest.mockResolvedValue({ challenge: 'ch' } as any);
      hydraDeveloper.acceptLogoutRequest.mockResolvedValue({ redirect_to: 'https://hydra/logout-done' } as any);
      hydraDeveloper.revokeToken.mockResolvedValue(undefined as any);
      const req = { cookies: { dev_refresh_token: 'rt-1' } } as unknown as Request;
      const res = { redirect: jest.fn(), clearCookie: jest.fn() } as unknown as Response;

      await controller.getLogoutDeveloper('ch', req, res);

      expect(hydraDeveloper.revokeToken).toHaveBeenCalledWith({ token: 'rt-1', tokenTypeHint: 'refresh_token' });
      expect(res.clearCookie).toHaveBeenCalledWith('dev_refresh_token', expect.objectContaining({ httpOnly: true }));
      expect(res.redirect).toHaveBeenCalledWith('https://hydra/logout-done');
    });

    it('redirects to front with error when hydra logout fails', async () => {
      hydraDeveloper.getLogoutRequest.mockRejectedValue(new Error('hydra error'));
      const req = { cookies: {} } as unknown as Request;
      const res = { redirect: jest.fn(), clearCookie: jest.fn() } as unknown as Response;

      await controller.getLogoutDeveloper('ch', req, res);
      expect(res.redirect).toHaveBeenCalledWith(expect.stringContaining('logout_failed'));
    });
  });

  // googleCallback / facebookCallback
  describe('googleCallback', () => {
    it('redirects to error when passport auth fails', async () => {
      const req = { query: {} } as unknown as Request;
      const res = { redirect: jest.fn(), headersSent: false } as unknown as Response;

      jest.spyOn(require('passport'), 'authenticate').mockImplementation((_: string, __: any, cb: any) => {
        cb(new Error('auth failed'), null, null);
        return () => {};
      });

      await controller.googleCallback(req, res);
      expect(res.redirect).toHaveBeenCalledWith('/login?error=google_auth_failed');
    });

    it('redirects to error when state is missing', async () => {
      const req = { query: {} } as unknown as Request;
      const res = { redirect: jest.fn(), headersSent: false } as unknown as Response;

      jest.spyOn(require('passport'), 'authenticate').mockImplementation((_: string, __: any, cb: any) => {
        cb(null, { id: 'g-1' }, null);
        return () => {};
      });

      await controller.googleCallback(req, res);
      expect(res.redirect).toHaveBeenCalledWith('/login?error=missing_state');
    });
  });

  describe('facebookCallback', () => {
    it('redirects to error when passport auth fails', async () => {
      const req = { query: {} } as unknown as Request;
      const res = { redirect: jest.fn(), headersSent: false } as unknown as Response;

      jest.spyOn(require('passport'), 'authenticate').mockImplementation((_: string, __: any, cb: any) => {
        cb(new Error('auth failed'), null, null);
        return () => {};
      });

      await controller.facebookCallback(req, res);
      expect(res.redirect).toHaveBeenCalledWith('/login?error=facebook_auth_failed');
    });
  });
});
