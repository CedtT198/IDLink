import { ForbiddenException } from '@nestjs/common';
import { RolesGuard } from './roles.guard';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

function context(user: any = {}) { return { getHandler: () => 'handler', getClass: () => 'class', switchToHttp: () => ({ getRequest: () => ({ user }) }) } as any; }
describe('RolesGuard', () => {
  const reflector: any = { getAllAndOverride: jest.fn() };
  let guard: RolesGuard;
  beforeEach(() => { jest.clearAllMocks(); guard = new RolesGuard(reflector); });
  it('allows routes without required roles', () => { reflector.getAllAndOverride.mockReturnValue(undefined); expect(guard.canActivate(context())).toBe(true); });
  it('allows an empty required role list', () => { reflector.getAllAndOverride.mockReturnValue([]); expect(guard.canActivate(context())).toBe(true); });
  it('allows a developer identity without checking role list', () => { reflector.getAllAndOverride.mockReturnValue(['owner']); expect(guard.canActivate(context({ identityType: 'developer', roles: [] }))).toBe(true); });
  it('allows a user with one of the required roles', () => { reflector.getAllAndOverride.mockReturnValue(['admin', 'editor']); expect(guard.canActivate(context({ identityType: 'user', roles: ['editor'] }))).toBe(true); });
  it('denies a user without required roles', () => { reflector.getAllAndOverride.mockReturnValue(['admin']); expect(() => guard.canActivate(context({ identityType: 'user', roles: ['reader'] }))).toThrow(ForbiddenException); });
  it('denies missing roles for a non-developer', () => { reflector.getAllAndOverride.mockReturnValue(['admin']); expect(() => guard.canActivate(context({ identityType: 'user' }))).toThrow(ForbiddenException); });
  it('checks handler metadata before class metadata', () => { reflector.getAllAndOverride.mockReturnValue(['admin']); guard.canActivate(context({ identityType: 'developer' })); expect(reflector.getAllAndOverride).toHaveBeenCalledWith(expect.any(String), ['handler', 'class']); });
});
