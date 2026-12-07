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
  