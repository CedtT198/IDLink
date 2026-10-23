import { UnauthorizedException } from '@nestjs/common';
import { HydraAnyIntrospectionGuard } from './hydra-any-introspection.guard';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

function ctx(request: any) { return { switchToHttp: () => ({ getRequest: () => request }) } as any; }
describe('HydraAnyIntrospectionGuard', () => {
  let developer: any; let publicHydra: any; let guard: HydraAnyIntrospectionGuard;
  beforeEach(() => { developer = { introspectToken: jest.fn() }; publicHydra = { introspectToken: jest.fn() }; guard = new HydraAnyIntrospectionGuard(developer, publicHydra); });
  it('accepts developer token and does not call public Hydra', async () => {
    developer.introspectToken.mockResolvedValue({ active: true, sub: 'dev-1', ext: { identityType: 'developer' } });
    const req: any = { headers: { authorization: 'Bearer token' } };
    await expect(guard.canActivate(ctx(req))).resolves.toBe(true);
    expect(req.user.idUser).toBe('dev-1'); expect(publicHydra.introspectToken).not.toHaveBeenCalled();
  });
  it('falls back to public Hydra when developer token is inactive', async () => {
    developer.introspectToken.mockResolvedValue({ active: false });
    publicHydra.introspectToken.mockResolvedValue({ active: true, sub: 'end-user' });
    const req: any = { headers: { authorization: 'Bearer token' } };
    await expect(guard.canActivate(ctx(req))).resolves.toBe(true);
    expect(publicHydra.introspectToken).toHaveBeenCalledWith('token'); expect(req.user.idUser).toBe('end-user');
  });
  it('rejects when both Hydra services mark token inactive', async () => {
    developer.introspectToken.mockResolvedValue({ active: false }); publicHydra.introspectToken.mockResolvedValue({ active: false });
    await expect(guard.canActivate(ctx({ headers: { authorization: 'Bearer token' } }))).rejects.toThrow(UnauthorizedException);
  });
  it('rejects missing bearer token before contacting Hydra', async () => {
    await expect(guard.canActivate(ctx({ headers: {} }))).rejects.toThrow(UnauthorizedException);
    expect(developer.introspectToken).not.toHaveBeenCalled();
  });
});
