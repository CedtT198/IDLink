import { UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { HYDRA_DEVELOPER_SERVICE, HYDRA_PUBLIC_SERVICE } from '../../hydra/hydra.module';
import { HydraDeveloperIntrospectionGuard } from './hydra-developer-introspection.guard';

function ctx(request: any) {
  return { switchToHttp: () => ({ getRequest: () => request }) } as any;
}


describe('HydraDeveloperIntrospectionGuard', () => {
  const activeToken = {
    active: true,
    sub: 'dev-1',
    scope: 'openid offline',
    client_id: 'dashboard',
    ext: { roles: ['admin'], identityType: 'developer', idTenant: 'tenant-1' },
  };

  let developerHydra: any;
  let publicHydra: any;
  let guard: HydraDeveloperIntrospectionGuard;

  const requestWith = (authorization?: string): any => ({ headers: authorization === undefined ? {} : { authorization } });


  // Built through the real Nest container so the @Inject() token wiring is part of what is tested.
  beforeEach(async () => {
    developerHydra = { introspectToken: jest.fn<(token: string) => Promise<any>>() };
    publicHydra = { introspectToken: jest.fn<(token: string) => Promise<any>>() };
    const moduleRef = await Test.createTestingModule({
      providers: [
        HydraDeveloperIntrospectionGuard,
        { provide: HYDRA_DEVELOPER_SERVICE, useValue: developerHydra },
        { provide: HYDRA_PUBLIC_SERVICE, useValue: publicHydra },
      ],
    }).compile();
    guard = moduleRef.get(HydraDeveloperIntrospectionGuard);
  });


  it('lets an active developer token through and attaches the user to the request', async () => {
    developerHydra.introspectToken.mockResolvedValue(activeToken);
    const request = requestWith('Bearer tok-1');

    await expect(guard.canActivate(ctx(request))).resolves.toBe(true);

    expect(developerHydra.introspectToken).toHaveBeenCalledWith('tok-1');
    expect(request.user).toEqual({
      idUser: 'dev-1',
      scope: 'openid offline',
      roles: ['admin'],
      identityType: 'developer',
      idTenant: 'tenant-1',
      clientId: 'dashboard',
    });
  });


  it('defaults the roles to an empty list when the token carries none', async () => {
    developerHydra.introspectToken.mockResolvedValue({ active: true, sub: 'dev-1' });
    const request = requestWith('Bearer tok-1');

    await guard.canActivate(ctx(request));

    expect(request.user.roles).toEqual([]);
  });


  it('only consults the developer Hydra: a token that is valid for the public Hydra is refused', async () => {
    developerHydra.introspectToken.mockResolvedValue({ active: false });
    publicHydra.introspectToken.mockResolvedValue(activeToken);
    const request = requestWith('Bearer end-user-token');

    await expect(guard.canActivate(ctx(request))).rejects.toThrow(UnauthorizedException);

    expect(publicHydra.introspectToken).not.toHaveBeenCalled();
    expect(request.user).toBeUndefined();
  });


  it.each([
    ['no Authorization header', undefined],
    ['a non-bearer scheme', 'Basic dXNlcjpwdw=='],
  ])('rejects %s without contacting Hydra', async (_label, authorization) => {
    await expect(guard.canActivate(ctx(requestWith(authorization)))).rejects.toThrow('Token missing.');

    expect(developerHydra.introspectToken).not.toHaveBeenCalled();
  });


  it('rejects an inactive (expired or revoked) token and leaves the request anonymous', async () => {
    developerHydra.introspectToken.mockResolvedValue({ active: false });
    const request = requestWith('Bearer expired');

    await expect(guard.canActivate(ctx(request))).rejects.toThrow('Invalid token, has expired or revoked.');

    expect(request.user).toBeUndefined();
  });


  it('rejects an active token that has no subject', async () => {
    developerHydra.introspectToken.mockResolvedValue({ active: true });
    const request = requestWith('Bearer tok-1');

    await expect(guard.canActivate(ctx(request))).rejects.toThrow(UnauthorizedException);

    expect(request.user).toBeUndefined();
  });


  it('fails closed when Hydra is unreachable', async () => {
    const failure = new Error('connect ECONNREFUSED');
    developerHydra.introspectToken.mockRejectedValue(failure);
    const request = requestWith('Bearer tok-1');

    await expect(guard.canActivate(ctx(request))).rejects.toBe(failure);

    expect(request.user).toBeUndefined();
  });
});
