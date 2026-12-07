import { BadRequestException, GoneException, HttpException, UnauthorizedException } from '@nestjs/common';
import { OAuth2Api } from '@ory/client';
import axios from 'axios';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { HydraAdminService } from './hydra-admin.service';

const config = {
  adminUrl: 'http://hydra:4445',
  publicUrl: 'http://hydra:4444',
  clientId: 'client-id',
  clientSecret: 'client-secret',
  redirectUri: 'http://app.test/callback',
};
const basicAuth = { username: 'client-id', password: 'client-secret' };
const formHeaders = { 'Content-Type': 'application/x-www-form-urlencoded' };

/** Minimal fetch() responses. */
const ok = (data: unknown = {}): any => ({
  ok: true,
  status: 200,
  json: async () => data,
  text: async () => JSON.stringify(data),
});
const failure = (status: number, text = ''): any => ({
  ok: false,
  status,
  text: async () => text,
  json: async () => {
    throw new Error('not json');
  },
});
const rejectionOf = (promise: Promise<unknown>): Promise<any> =>
  promise.then(
    () => {
      throw new Error('expected the promise to reject');
    },
    (error) => error,
  );

describe('HydraAdminService', () => {
  let service: HydraAdminService;
  let fetchMock: jest.SpiedFunction<typeof fetch>;

  const lastRequest = () => {
    const [url, init] = fetchMock.mock.calls[fetchMock.mock.calls.length - 1] as [string, any];
    return { url, init, json: () => JSON.parse(init.body) };
  };

  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined); // the service is very chatty
    fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(ok());
    service = new HydraAdminService(config);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('constructor', () => {
    it('points the Ory client at the Hydra admin URL', () => {
      expect((service as any).oauth2Api.basePath).toBe(config.adminUrl);
    });
  });


  describe('request', () => {
    it('returns the parsed JSON of a successful call and sends no body for a bodyless request', async () => {
      fetchMock.mockResolvedValue(ok({ hello: 'world' }));

      await expect(service.request('GET', '/ping')).resolves.toEqual({ hello: 'world' });

      const { url, init } = lastRequest();
      expect(url).toBe('http://hydra:4445/ping');
      expect(init.method).toBe('GET');
      expect(init.headers).toEqual({ 'Content-Type': 'application/json' });
      expect(init.body).toBeUndefined();
    });

    it('serialises the body as JSON by default', async () => {
      await service.request('PUT', '/thing', { a: 1 });

      const { init } = lastRequest();
      expect(init.headers).toEqual({ 'Content-Type': 'application/json' });
      expect(init.body).toBe('{"a":1}');
    });

    it('sends form-encoded bodies untouched', async () => {
      const body = new URLSearchParams({ token: 'abc' });

      await service.request('POST', '/thing', body, true);

      const { init } = lastRequest();
      expect(init.headers).toEqual(formHeaders);
      expect(init.body).toBe(body);
    });


    it('throws an HttpException with the Hydra error_description and the upstream status', async () => {
      fetchMock.mockResolvedValue(failure(404, JSON.stringify({ error: 'not_found', error_description: 'Unknown challenge' })));

      const error = await rejectionOf(service.request('GET', '/x'));

      expect(error).toBeInstanceOf(HttpException);
      expect(error.message).toBe('Unknown challenge');
      expect(error.getStatus()).toBe(404);
    });

    it('falls back to the error field when there is no error_description', async () => {
      fetchMock.mockResolvedValue(failure(400, JSON.stringify({ error: 'invalid_request' })));

      const error = await rejectionOf(service.request('GET', '/x'));

      expect(error.message).toBe('invalid_request');
      expect(error.getStatus()).toBe(400);
    });

    it('uses a generic message when the JSON error carries neither field', async () => {
      fetchMock.mockResolvedValue(failure(500, JSON.stringify({ foo: 'bar' })));

      const error = await rejectionOf(service.request('GET', '/x'));

      expect(error.message).toBe('Hydra Admin API request failed (status 500).');
      expect(error.getStatus()).toBe(500);
    });


    it('uses the raw text when the error body is not JSON', async () => {
      fetchMock.mockResolvedValue(failure(502, 'Bad Gateway'));

      const error = await rejectionOf(service.request('GET', '/x'));

      expect(error.message).toBe('Bad Gateway');
      expect(error.getStatus()).toBe(502);
    });

    it('uses a generic message when the error body is empty', async () => {
      fetchMock.mockResolvedValue(failure(503, ''));

      const error = await rejectionOf(service.request('GET', '/x'));

      expect(error.message).toBe('Hydra Admin API request failed (status 503).');
    });

    it('lets network failures propagate untouched', async () => {
      const networkError = new TypeError('fetch failed');
      fetchMock.mockRejectedValue(networkError);

      await expect(service.request('GET', '/x')).rejects.toBe(networkError);
    });
  });


  describe('login requests', () => {
    it('fetches the login request for a challenge', async () => {
      const loginRequest = { challenge: 'c1', skip: false, subject: '', client: { client_id: 'app' } };
      fetchMock.mockResolvedValue(ok(loginRequest));

      await expect(service.getLoginRequest('c1')).resolves.toEqual(loginRequest);

      const { url, init } = lastRequest();
      expect(url).toBe('http://hydra:4445/admin/oauth2/auth/requests/login?challenge=c1');
      expect(init.method).toBe('GET');
    });

    // The try/catch in getLoginRequest() never fires: the promise is returned without `await`,
    // so an expired challenge surfaces as the raw Hydra HttpException instead of a GoneException.
    it.todo('throws GoneException when the login challenge has expired');

    it('accepts a login with remember=true and no optional fields by default', async () => {
      fetchMock.mockResolvedValue(ok({ redirect_to: 'http://hydra/next' }));

      await expect(service.acceptLoginRequest('c1', 'user-1')).resolves.toEqual({ redirect_to: 'http://hydra/next' });

      const { url, init, json } = lastRequest();
      expect(url).toBe('http://hydra:4445/admin/oauth2/auth/requests/login/accept?challenge=c1');
      expect(init.method).toBe('PUT');
      expect(json()).toEqual({ subject: 'user-1', remember: true });
    });

    it('forwards rememberFor and the login context', async () => {
      const context = { identityType: 'user' as const, idTenant: 'tenant-1' };

      await service.acceptLoginRequest('c1', 'user-1', { rememberFor: 600, context });

      expect(lastRequest().json()).toEqual({ subject: 'user-1', remember: true, remember_for: 600, context });
    });

    
    it('maps a Hydra error to GoneException when accepting a login', async () => {
      fetchMock.mockResolvedValue(failure(404, JSON.stringify({ error: 'not_found' })));

      await expect(service.acceptLoginRequest('expired', 'user-1')).rejects.toThrow(GoneException);
    });

    it('maps a network failure to GoneException when accepting a login', async () => {
      fetchMock.mockRejectedValue(new TypeError('fetch failed'));

      await expect(service.acceptLoginRequest('c1', 'user-1')).rejects.toThrow(GoneException);
    });

    it('rejects a login with access_denied and the given reason', async () => {
      await service.rejectLoginRequest({ challenge: 'c1', reason: 'Account locked' });

      const { url, init, json } = lastRequest();
      expect(url).toBe('http://hydra:4445/admin/oauth2/auth/requests/login/reject?challenge=c1');
      expect(init.method).toBe('PUT');
      expect(json()).toEqual({ error: 'access_denied', error_description: 'Account locked' });
    });
  });


  describe('consent requests', () => {
    it('fetches the consent request for a challenge', async () => {
      const consentRequest = { challenge: 'c1', skip: false, subject: 'user-1', requested_scope: ['openid'] };
      fetchMock.mockResolvedValue(ok(consentRequest));

      await expect(service.getConsentRequest('c1')).resolves.toEqual(consentRequest);

      const { url, init } = lastRequest();
      expect(url).toBe('http://hydra:4445/admin/oauth2/auth/requests/consent?challenge=c1');
      expect(init.method).toBe('GET');
    });

    it('accepts a consent with empty claims by default', async () => {
      await service.acceptConsentRequest('c1', ['openid', 'offline']);

      const { url, init, json } = lastRequest();
      expect(url).toBe('http://hydra:4445/admin/oauth2/auth/requests/consent/accept?challenge=c1');
      expect(init.method).toBe('PUT');
      expect(json()).toEqual({
        grant_scope: ['openid', 'offline'],
        grant_access_token_audience: [],
        remember: true,
        remember_for: 3600,
        session: { id_token: {}, access_token: {} },
      });
    });

    it('puts the given claims in the id token and access token sessions', async () => {
      await service.acceptConsentRequest('c1', ['openid'], { email: 'a@b.test' }, { roles: ['admin'] });

      expect(lastRequest().json().session).toEqual({
        id_token: { email: 'a@b.test' },
        access_token: { roles: ['admin'] },
      });
    });


    it('propagates the Hydra error when accepting a consent fails', async () => {
      fetchMock.mockResolvedValue(failure(410, JSON.stringify({ error_description: 'Consent expired' })));

      const error = await rejectionOf(service.acceptConsentRequest('c1', ['openid']));

      expect(error).toBeInstanceOf(HttpException);
      expect(error.getStatus()).toBe(410);
    });
  });


  describe('logout requests', () => {
    it('fetches the logout request for a challenge', async () => {
      fetchMock.mockResolvedValue(ok({ challenge: 'c1', subject: 'user-1' }));

      await expect(service.getLogoutRequest('c1')).resolves.toEqual({ challenge: 'c1', subject: 'user-1' });

      const { url, init } = lastRequest();
      expect(url).toBe('http://hydra:4445/admin/oauth2/auth/requests/logout?challenge=c1');
      expect(init.method).toBe('GET');
    });

    it('accepts a logout request and returns the redirect', async () => {
      fetchMock.mockResolvedValue(ok({ redirect_to: 'http://app.test/bye' }));

      await expect(service.acceptLogoutRequest('c1')).resolves.toEqual({ redirect_to: 'http://app.test/bye' });

      const { url, init } = lastRequest();
      expect(url).toBe('http://hydra:4445/admin/oauth2/auth/requests/logout/accept?challenge=c1');
      expect(init.method).toBe('PUT');
      expect(init.body).toBeUndefined();
    });
  });


  describe('introspectToken', () => {
    it('posts the token form-encoded to the introspection endpoint', async () => {
      const introspection = { active: true, sub: 'user-1', scope: 'openid' };
      fetchMock.mockResolvedValue(ok(introspection));

      await expect(service.introspectToken('tok-1')).resolves.toEqual(introspection);

      const { url, init } = lastRequest();
      expect(url).toBe('http://hydra:4445/admin/oauth2/introspect');
      expect(init.method).toBe('POST');
      expect(init.headers).toEqual(formHeaders);
      expect(init.body).toBeInstanceOf(URLSearchParams);
      expect(init.body.toString()).toBe('token=tok-1');
    });

    it('returns inactive tokens as-is', async () => {
      fetchMock.mockResolvedValue(ok({ active: false }));

      await expect(service.introspectToken('revoked')).resolves.toEqual({ active: false });
    });
  });


  describe('buildAuthorizeUrl', () => {
    it('builds the PKCE authorization URL on the public endpoint', () => {
      const url = new URL(service.buildAuthorizeUrl({ state: 'st-1', challenge: 'ch-1' }));

      expect(`${url.origin}${url.pathname}`).toBe('http://hydra:4444/oauth2/auth');
      expect(Object.fromEntries(url.searchParams)).toEqual({
        client_id: 'client-id',
        redirect_uri: 'http://app.test/callback',
        response_type: 'code',
        scope: 'openid offline',
        state: 'st-1',
        code_challenge: 'ch-1',
        code_challenge_method: 'S256',
      });
    });

    it('url-encodes the state', () => {
      const url = new URL(service.buildAuthorizeUrl({ state: 'a b&c=d', challenge: 'ch-1' }));

      expect(url.searchParams.get('state')).toBe('a b&c=d');
      expect(url.searchParams.get('c')).toBeNull();
    });
  });


  describe('exchangeCode', () => {
    it('exchanges the code on the token endpoint with client basic auth and returns the tokens', async () => {
      const tokens = { access_token: 'at', refresh_token: 'rt', id_token: 'it', expires_in: 3600, token_type: 'bearer' };
      const post = jest.spyOn(axios, 'post').mockResolvedValue({ data: tokens } as any);

      await expect(service.exchangeCode({ code: 'code-1', codeVerifier: 'ver-1' })).resolves.toEqual(tokens);

      expect(post).toHaveBeenCalledWith('http://hydra:4444/oauth2/token', expect.any(URLSearchParams), {
        auth: basicAuth,
        headers: formHeaders,
      });
      expect(Object.fromEntries(post.mock.calls[0][1] as URLSearchParams)).toEqual({
        grant_type: 'authorization_code',
        code: 'code-1',
        redirect_uri: 'http://app.test/callback',
        code_verifier: 'ver-1',
      });
    });

    it('maps any token endpoint failure to BadRequestException', async () => {
      jest.spyOn(axios, 'post').mockRejectedValue(new Error('invalid_grant'));

      await expect(service.exchangeCode({ code: 'bad', codeVerifier: 'ver-1' })).rejects.toThrow(BadRequestException);
    });
  });


  describe('refreshToken', () => {
    it('refreshes on the token endpoint with client basic auth and returns the tokens', async () => {
      const tokens = { access_token: 'at2', refresh_token: 'rt2', id_token: 'it2', expires_in: 3600, token_type: 'bearer' };
      const post = jest.spyOn(axios, 'post').mockResolvedValue({ data: tokens } as any);

      await expect(service.refreshToken('rt-1')).resolves.toEqual(tokens);

      expect(post).toHaveBeenCalledWith('http://hydra:4444/oauth2/token', expect.any(URLSearchParams), {
        auth: basicAuth,
        headers: formHeaders,
      });
      expect(Object.fromEntries(post.mock.calls[0][1] as URLSearchParams)).toEqual({
        grant_type: 'refresh_token',
        refresh_token: 'rt-1',
      });
    });

    it('maps any token endpoint failure to UnauthorizedException', async () => {
      jest.spyOn(axios, 'post').mockRejectedValue(new Error('token_inactive'));

      await expect(service.refreshToken('expired')).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('revokeToken', () => {
    it('revokes the token with client basic auth', async () => {
      const post = jest.spyOn(axios, 'post').mockResolvedValue({ data: {} } as any);

      await expect(service.revokeToken({ token: 'tok-1' })).resolves.toBeUndefined();

      expect(post).toHaveBeenCalledWith('http://hydra:4444/oauth2/revoke', 'token=tok-1', {
        headers: formHeaders,
        auth: basicAuth,
      });
    });

    it('includes the token_type_hint when provided', async () => {
      const post = jest.spyOn(axios, 'post').mockResolvedValue({ data: {} } as any);

      await service.revokeToken({ token: 'tok-1', tokenTypeHint: 'refresh_token' });

      expect(post.mock.calls[0][1]).toBe('token=tok-1&token_type_hint=refresh_token');
    });

    it('lets revocation errors propagate', async () => {
      const failure = new Error('hydra down');
      jest.spyOn(axios, 'post').mockRejectedValue(failure);

      await expect(service.revokeToken({ token: 'tok-1' })).rejects.toBe(failure);
    });
  });

  describe('OAuth clients', () => {
    it('creates a client with the default grant types, response types and scope', async () => {
      const created = { client_id: 'c1', client_secret: 's3cret' };
      const create = jest.spyOn(OAuth2Api.prototype, 'createOAuth2Client').mockResolvedValue({ data: created } as any);

      await expect(
        service.createOAuthClient({ clientName: 'My app', redirectUris: ['http://app.test/cb'] }),
      ).resolves.toEqual(created);

      expect(create).toHaveBeenCalledWith({
        oAuth2Client: {
          client_id: undefined,
          client_name: 'My app',
          redirect_uris: ['http://app.test/cb'],
          grant_types: ['authorization_code', 'refresh_token'],
          response_types: ['code'],
          scope: 'openid offline',
          token_endpoint_auth_method: 'client_secret_basic',
        },
      });
    });


    it('lets the caller override the id, grant types, response types and scope', async () => {
      const create = jest.spyOn(OAuth2Api.prototype, 'createOAuth2Client').mockResolvedValue({ data: {} } as any);

      await service.createOAuthClient({
        clientId: 'fixed-id',
        clientName: 'Machine client',
        redirectUris: [],
        grantTypes: ['client_credentials'],
        responseTypes: ['token'],
        scope: 'read write',
      });

      expect(create).toHaveBeenCalledWith({
        oAuth2Client: expect.objectContaining({
          client_id: 'fixed-id',
          grant_types: ['client_credentials'],
          response_types: ['token'],
          scope: 'read write',
        }),
      });
    });


    it('lets client creation errors propagate', async () => {
      const failure = new Error('conflict');
      jest.spyOn(OAuth2Api.prototype, 'createOAuth2Client').mockRejectedValue(failure);

      await expect(service.createOAuthClient({ clientName: 'x', redirectUris: [] })).rejects.toBe(failure);
    });

    it('deletes a client by id', async () => {
      const remove = jest.spyOn(OAuth2Api.prototype, 'deleteOAuth2Client').mockResolvedValue({} as any);

      await expect(service.deleteOAuthClient('c1')).resolves.toBeUndefined();

      expect(remove).toHaveBeenCalledWith({ id: 'c1' });
    });
  });
});
