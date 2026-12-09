import { UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { HYDRA_DEVELOPER_SERVICE, HYDRA_PUBLIC_SERVICE } from '../../hydra/hydra.module';
import { HydraPublicIntrospectionGuard } from './hydra-public-introspection.guard';

function ctx(request: any) {
  return { switchToHttp: () => ({ getRequest: () => request }) } as any;
}


describe('HydraPublicIntrospectionGuard', () => {
  const activeToken = {
    active: true,
    sub: 'user-1',
    scope: 'openid offline',
    client_id: 'customer-app',
    ext: { roles: ['member'], identityType: 'user', idTenant: 'tenant-1' },
  };

  let developerHydra: any;
  let publicHydra: any;
  let guard: HydraPublicIntrospectionGuard;

  const requestWith = (authorization?: string): any => ({ headers: authorization === undefined ? {} : { authorization } });


  // Built through the real Nest container so the @Inject() token wiring is part of what is tested.
  beforeEach(async () => {
    developerHydra = { introspectToken: jest.fn<(token: string) => Promise<any>>() };
    publicHydra = { introspectToken: jest.fn<(token: string) => Promise<any>>() };
    const moduleRef = await Test.createTestingModule({
      providers: [
        HydraPublicIntrospectionGuard,
        { provide: HYDRA_DEVELOPER_SERVICE, useValue: developerHydra },
        { provide: HYDRA_PUBLIC_SERVICE, useValue: publicHydra },
      ],
    }).compile();
    guard = moduleRef.get(HydraPublicIntrospectionGuard);
  });


  it('lets an active end-user token through and attaches the user to the request', async () => {
    publicHydra.introspectToken.mockResolvedValue(activeToken);
    const request = requestWith('Bearer tok-1');

    await expect(guard.canActivate(ctx(request))).resolves.toBe(true);

    expect(publicHydra.introspectToken).toHaveBeenCalledWith('tok-1');
    expect(request.user).toEqual({
      idUser: 'user-1',
      scope: 'openid offline',
      roles: ['member'],
      identityType: 'user',
      idTenant: 'tenant-1',
      clientId: 'customer-app',
    });
  });


  it('defaults the roles to an empty list when the token carries none', async () => {
    publicHydra.introspectToken.mockResolvedValue({ active: true, sub: 'user-1' });
    const request = requestWith('Bearer tok-1');

    await guard.canActivate(ctx(request));

    expect(request.user.roles).toEqual([]);
  });


  it('only consults the public Hydra: a token that is valid for the developer Hydra is refused', async () => {
    publicHydra.introspectToken.mockResolvedValue({ active: false });
    developerHydra.introspectToken.mockResolvedValue(activeToken);
    const request = requestWith('Bearer developer-token');

    await expect(guard.canActivate(ctx(request))).rejects.toThrow(UnauthorizedException);

    expect(developerHydra.introspectToken).not.toHaveBeenCalled();
    expect(request.user).toBeUndefined();
  });


  it.each([
    ['no Authorization header', undefined],
    ['a non-bearer scheme', 'Basic dXNlcjpwdw=='],
  ])('rejects %s without contacting Hydra', async (_label, authorization) => {
    await expect(guard.canActivate(ctx(requestWith(authorization)))).rejects.toThrow('Token missing.');

    expect(publicHydra.introspectToken).not.toHaveBeenCalled();
  });

  it('rejects an inactive (expired or revoked) token and leaves the request anonymous', async () => {
    publicHydra.introspectToken.mockResolvedValue({ active: false });
    const request = requestWith('Bearer expired');

    await expect(guard.canActivate(ctx(request))).rejects.toThrow('Invalid token, has expired or revoked.');

    expect(request.user).toBeUndefined();
  });


  it('rejects an active token that has no subject', async () => {
    publicHydra.introspectToken.mockResolvedValue({ active: true });
    const request = requestWith('Bearer tok-1');

    await expect(guard.canActivate(ctx(request))).rejects.toThrow(UnauthorizedException);

    expect(request.user).toBeUndefined();
  });


  it('fails closed when Hydra is unreachable', async () => {
    const failure = new Error('connect ECONNREFUSED');
    publicHydra.introspectToken.mockRejectedValue(failure);
    const request = requestWith('Bearer tok-1');

    await expect(guard.canActivate(ctx(request))).rejects.toBe(failure);

    expect(request.user).toBeUndefined();
  });
});