import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { TenantGuard, TENANT_SOURCE_KEY, SKIP_TENANT_CHECK_KEY } from './tenant.guard';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

const tenantId = '123e4567-e89b-42d3-a456-426614174000';
function ctx(req: any) { return { getHandler: () => 'handler', getClass: () => 'class', switchToHttp: () => ({ getRequest: () => req }) } as any; }
describe('TenantGuard', () => {
  let reflector: any; let tenants: any; let guard: TenantGuard; let req: any;
  beforeEach(() => { reflector = { getAllAndOverride: jest.fn().mockReturnValue(undefined) }; tenants = { hasAccess: jest.fn() }; guard = new TenantGuard(reflector, tenants); req = { user: { idUser: 'dev-1', identityType: 'developer', roles: [] }, params: { idTenant: tenantId }, headers: {}, body: {} }; jest.spyOn(console, 'log').mockImplementation(() => {}); });
  afterEach(() => { jest.restoreAllMocks(); });
  it('skips validation when route metadata opts out', async () => { reflector.getAllAndOverride.mockImplementation((key: string) => key === SKIP_TENANT_CHECK_KEY ? true : undefined); await expect(guard.canActivate(ctx(req))).resolves.toBe(true); expect(tenants.hasAccess).not.toHaveBeenCalled(); });
  it('rejects requests without an authenticated actor', async () => { req.user = undefined; await expect(guard.canActivate(ctx(req))).rejects.toThrow(ForbiddenException); });
  it('rejects missing tenant context', async () => { req.params = {}; await expect(guard.canActivate(ctx(req))).rejects.toThrow(BadRequestException); });
  it.each(['not-a-uuid', ['x'], 123])('rejects malformed tenant ids: %s', async (id) => { req.params.idTenant = id; await expect(guard.canActivate(ctx(req))).rejects.toThrow(BadRequestException); });
  it('allows a developer with tenant access and attaches tenantId', async () => { tenants.hasAccess.mockResolvedValue(true); await expect(guard.canActivate(ctx(req))).resolves.toBe(true); expect(tenants.hasAccess).toHaveBeenCalledWith('dev-1', tenantId); expect(req.tenantId).toBe(tenantId); });
  it('denies a developer without tenant access', async () => { tenants.hasAccess.mockResolvedValue(false); await expect(guard.canActivate(ctx(req))).rejects.toThrow(ForbiddenException); expect(req.tenantId).toBeUndefined(); });
  it('fails closed for non-developer identities', async () => { req.user.identityType = 'user'; await expect(guard.canActivate(ctx(req))).rejects.toThrow(ForbiddenException); expect(tenants.hasAccess).not.toHaveBeenCalled(); });
  it('supports a custom resolver source', async () => { tenants.hasAccess.mockResolvedValue(true); const resolver = jest.fn<(req: any) => Promise<string>>().mockResolvedValue(tenantId); reflector.getAllAndOverride.mockImplementation((key: string) => key === TENANT_SOURCE_KEY ? { type: 'resolve', resolver } : undefined); await guard.canActivate(ctx(req)); expect(resolver).toHaveBeenCalledWith(req); });
  it('supports header tenant source', async () => { req.params = {}; req.headers['x-tenant-id'] = tenantId; tenants.hasAccess.mockResolvedValue(true); reflector.getAllAndOverride.mockImplementation((key: string) => key === TENANT_SOURCE_KEY ? { type: 'header' } : undefined); await expect(guard.canActivate(ctx(req))).resolves.toBe(true); });
});
