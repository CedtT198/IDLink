import { describe, expect, it, jest, beforeEach } from '@jest/globals';
import { OauthController } from './oauth.controller';
import type { HydraAdminService } from '../hydra/hydra-admin.service';
import type { ApplicationsService } from '../applications/applications.service';
import type { SessionStoreService } from './redis/session-store.service';
import type { Request, Response } from 'express';

describe('OauthController', () => {
  let hydraDeveloper: jest.Mocked<HydraAdminService>;
  let hydraPublic: jest.Mocked<HydraAdminService>;
  let appService: jest.Mocked<ApplicationsService>;
  let sessionStore: jest.Mocked<SessionStoreService>;
  let controller: OauthController;

  beforeEach(() => {
    hydraDeveloper = {
      getLoginRequest: jest.fn(),
      acceptLoginRequest: jest.fn(),
      getLogoutRequest: jest.fn(),
      acceptLogoutRequest: jest.fn(),
      revokeToken: jest.fn(),
      refreshToken: jest.fn(),
      exchangeCode: jest.fn(),
      buildAuthorizeUrl: jest.fn(() => 'https://hydra/oauth2/auth?client_id=test'),
      introspectToken: jest.fn(),
      createOAuthClient: jest.fn(),
      deleteOAuthClient: jest.fn(),
      rejectLoginRequest: jest.fn(),
      getConsentRequest: jest.fn(),
      acceptConsentRequest: jest.fn(),
    } as any;

    hydraPublic = { ...hydraDeveloper } as any;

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

    sessionStore = {
      get: jest.fn(),
      getAndDelete: jest.fn(),
      set: jest.fn(),
      delete: jest.fn(),
    } as any;

    controller = new OauthController(
      hydraDeveloper,
      hydraPublic,
      sessionStore,
      appService,
    );
  });

  describe('authorize', () => {
    it('throws BadRequestException when client_id is missing', async () => {
      const res = { redirect: jest.fn() } as unknown as Response;
      await expect(controller.authorize('', 'https://cb.com', undefined, undefined, undefined, res))
        .rejects.toThrow('Invalid client_id.');
    });

    it('throws BadRequestException when client_id exceeds 128 chars', async () => {
      const res = { redirect: jest.fn() } as unknown as Response;
      await expect(controller.authorize('x'.repeat(129), 'https://cb.com', undefined, undefined, undefined, res))
        .rejects.toThrow('Invalid client_id.');
    });

    it('throws BadRequestException when redirect_uri is missing', async () => {
      const res = { redirect: jest.fn() } as unknown as Response;
      await expect(controller.authorize('client-1', '', undefined, undefined, undefined, res))
        .rejects.toThrow('Invalid redirect_uri.');
    });

    it('throws BadRequestException when redirect_uri is not registered', async () => {
      appService.validateApp.mockResolvedValue({ redirectUris: ['https://other.com'] } as any);
      const res = { redirect: jest.fn() } as unknown as Response;
      await expect(controller.authorize('client-1', 'https://cb.com', undefined, undefined, undefined, res))
        .rejects.toThrow('redirect_uri is not registered for this application.');
    });

    it('throws BadRequestException for invalid code_challenge', async () => {
      appService.validateApp.mockResolvedValue({ redirectUris: ['https://cb.com'] } as any);
      const res = { redirect: jest.fn() } as unknown as Response;
      await expect(controller.authorize('client-1', 'https://cb.com', undefined, 'bad-challenge!', undefined, res))
        .rejects.toThrow('Invalid code_challenge.');
    });

    it('throws BadRequestException when code_challenge_method is not S256', async () => {
      appService.validateApp.mockResolvedValue({ redirectUris: ['https://cb.com'] } as any);
      const res = { redirect: jest.fn() } as unknown as Response;
      await expect(controller.authorize('client-1', 'https://cb.com', undefined, 'a'.repeat(43), 'plain', res))
        .rejects.toThrow('Only code_challenge_method=S256 is supported.');
    });

    it('throws BadRequestException when user client has no code_challenge', async () => {
      appService.validateApp.mockResolvedValue({ redirectUris: ['https://cb.com'] } as any);
      const original = process.env.HYDRA_DEVELOPER_CLIENT_ID;
      process.env.HYDRA_DEVELOPER_CLIENT_ID = 'other-client';
      const res = { redirect: jest.fn(), cookie: jest.fn() } as unknown as Response;

      await expect(controller.authorize('user-client', 'https://cb.com', undefined, undefined, undefined, res))
        .rejects.toThrow('code_challenge is required for public clients.');

      process.env.HYDRA_DEVELOPER_CLIENT_ID = original;
    });

    it('creates session, sets cookie, and redirects to hydra for developer', async () => {
      appService.validateApp.mockResolvedValue({ redirectUris: ['https://cb.com'] } as any);
      hydraDeveloper.buildAuthorizeUrl.mockReturnValue('https://hydra/oauth2/auth?client_id=dev');
      sessionStore.set.mockResolvedValue(undefined as any);
      const res = { redirect: jest.fn(), cookie: jest.fn() } as unknown as Response;

      const original = process.env.HYDRA_DEVELOPER_CLIENT_ID;
      process.env.HYDRA_DEVELOPER_CLIENT_ID = 'dev-client';

      await controller.authorize('dev-client', 'https://cb.com', 'state-123', undefined, undefined, res);

      expect(sessionStore.set).toHaveBeenCalled();
      expect(res.cookie).toHaveBeenCalledWith('idlink_session', expect.any(String), expect.objectContaining({ httpOnly: true }));
      expect(res.redirect).toHaveBeenCalledWith(expect.stringContaining('https://hydra/oauth2/auth'));

      process.env.HYDRA_DEVELOPER_CLIENT_ID = original;
    });

    it('uses hydraPublic for user clientId', async () => {
      appService.validateApp.mockResolvedValue({ redirectUris: ['https://cb.com'] } as any);
      sessionStore.set.mockResolvedValue(undefined as any);
      const res = { redirect: jest.fn(), cookie: jest.fn() } as unknown as Response;

      const original = process.env.HYDRA_DEVELOPER_CLIENT_ID;
      process.env.HYDRA_DEVELOPER_CLIENT_ID = 'other-client';

      await controller.authorize('user-client', 'https://cb.com', undefined, 'a'.repeat(43), 'S256', res);

      expect(hydraPublic.buildAuthorizeUrl).toHaveBeenCalled();

      process.env.HYDRA_DEVELOPER_CLIENT_ID = original;
    });
  });

  describe('handleCallback', () => {
    it('throws UnauthorizedException when no session cookie', async () => {
      const req = { cookies: {} } as Request;
      const res = { clearCookie: jest.fn() } as unknown as Response;

      await expect(controller.callbackPublic('code-123', 'state-456', req, res))
        .rejects.toThrow('Login session expired. Please try again');
    });

    it('throws UnauthorizedException when session not found in store', async () => {
      sessionStore.get.mockResolvedValue(null as any);
      const req = { cookies: { idlink_session: 'sess-1' } } as unknown as Request;
      const res = { clearCookie: jest.fn() } as unknown as Response;

      await expect(controller.callbackPublic('code-123', 'state-456', req, res))
        .rejects.toThrow('Cannot find login session or has expired.');
    });

    it('throws when redirect_uri does not match session', async () => {
      sessionStore.get.mockResolvedValue({
        clientId: 'client-1',
        redirectUri: 'https://original.com',
        hydraState: 'state-456',
        verifier: 'verifier-1',
      } as any);
      appService.findByClientId.mockResolvedValue({ redirectUris: ['https://other.com'] } as any);
      sessionStore.delete.mockResolvedValue(undefined as any);
      const req = { cookies: { idlink_session: 'sess-1' } } as unknown as Request;
      const res = { clearCookie: jest.fn() } as unknown as Response;

      await expect(controller.callbackPublic('code-123', 'state-456', req, res))
        .rejects.toThrow('Invalid redirect_uri.');
    });

    it('throws when state does not match', async () => {
      sessionStore.get.mockResolvedValue({
        clientId: 'client-1',
        redirectUri: 'https://cb.com',
        hydraState: 'expected-state',
        verifier: 'verifier-1',
      } as any);
      appService.findByClientId.mockResolvedValue({ redirectUris: ['https://cb.com'] } as any);
      sessionStore.delete.mockResolvedValue(undefined as any);
      const req = { cookies: { idlink_session: 'sess-1' } } as unknown as Request;
      const res = { clearCookie: jest.fn() } as unknown as Response;

      await expect(controller.callbackPublic('code-123', 'wrong-state', req, res))
        .rejects.toThrow('Invalid state parameter.');
    });

    it('exchanges code, creates idlink code, and redirects', async () => {
      sessionStore.get.mockResolvedValue({
        clientId: 'client-1',
        redirectUri: 'https://cb.com',
        hydraState: 'state-456',
        verifier: 'verifier-1',
        state: 'client-state',
        codeChallenge: undefined,
      } as any);
      appService.findByClientId.mockResolvedValue({ redirectUris: ['https://cb.com'] } as any);
      hydraPublic.exchangeCode.mockResolvedValue({
        access_token: 'at',
        refresh_token: 'rt',
        id_token: 'it',
      } as any);
      sessionStore.set.mockResolvedValue(undefined as any);
      sessionStore.delete.mockResolvedValue(undefined as any);
      const req = { cookies: { idlink_session: 'sess-1' } } as unknown as Request;
      const res = { redirect: jest.fn(), clearCookie: jest.fn() } as unknown as Response;

      await controller.callbackPublic('code-123', 'state-456', req, res);

      expect(hydraPublic.exchangeCode).toHaveBeenCalledWith({ code: 'code-123', codeVerifier: 'verifier-1' });
      expect(sessionStore.set).toHaveBeenCalledWith(expect.stringContaining('code:'), expect.any(Object), expect.any(Object));
      expect(sessionStore.delete).toHaveBeenCalledWith('sess-1');
      expect(res.clearCookie).toHaveBeenCalledWith('idlink_session');
      expect(res.redirect).toHaveBeenCalledWith(expect.stringContaining('https://cb.com'));
    });
  });
});
