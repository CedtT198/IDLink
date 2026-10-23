import { UnauthorizedException } from '@nestjs/common';
import { attachUserFromIntrospection, extractBearerToken, introspectOrThrow } from './hydra-introspection.util';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

describe('Hydra introspection utilities', () => {
  const request: any = { headers: {} };
  beforeEach(() => { request.headers = {}; delete request.user; });

  describe('extractBearerToken', () => {
    it('extracts a bearer token', () => {
      request.headers.authorization = 'Bearer abc.def';
      expect(extractBearerToken(request)).toBe('abc.def');
    });
    it.each([undefined, 'Basic abc', 'bearer abc', 'Bearer', ''])('rejects malformed authorization header: %s', (header) => {
      request.headers.authorization = header;
      expect(() => extractBearerToken(request)).toThrow(UnauthorizedException);
    });
    it('does not silently accept an empty token after the prefix', () => {
      request.headers.authorization = 'Bearer ';
      expect(extractBearerToken(request)).toBe('');
    });
  });

  describe('attachUserFromIntrospection', () => {
    it('maps claims onto request.user', () => {
      attachUserFromIntrospection(request, { active: true, sub: 'user-1', scope: 'openid profile', client_id: 'client-1', ext: { roles: ['admin'], identityType: 'developer', idTenant: 'tenant-1' } } as any);
      expect(request.user).toEqual({ idUser: 'user-1', scope: 'openid profile', roles: ['admin'], identityType: 'developer', idTenant: 'tenant-1', clientId: 'client-1' });
    });
    it('defaults roles to an empty array when ext.roles is absent', () => {
      attachUserFromIntrospection(request, { active: true, sub: 'user-1' } as any);
      expect(request.user.roles).toEqual([]);
    });
    it('rejects an active token without subject', () => {
      expect(() => attachUserFromIntrospection(request, { active: true } as any)).toThrow(UnauthorizedException);
    });
  });

  describe('introspectOrThrow', () => {
    it('introspects the bearer token and attaches the identity', async () => {
      request.headers.authorization = 'Bearer token';
      const hydra: any = { introspectToken: jest.fn(async (_token: string) => ({ active: true, sub: 'u1' })) };
      const result = await introspectOrThrow(hydra, request);
      expect(hydra.introspectToken).toHaveBeenCalledWith('token');
      expect(result.active).toBe(true);
      expect(request.user.idUser).toBe('u1');
    });
    it('rejects inactive tokens', async () => {
      request.headers.authorization = 'Bearer expired';
      await expect(introspectOrThrow({ introspectToken: jest.fn(async () => ({ active: false })) } as any, request)).rejects.toThrow(UnauthorizedException);
    });
    it('propagates Hydra errors', async () => {
      request.headers.authorization = 'Bearer token';
      const error = new Error('Hydra unavailable');
      await expect(introspectOrThrow({ introspectToken: jest.fn(async () => { throw error; }) } as any, request)).rejects.toBe(error);
    });
  });
});
