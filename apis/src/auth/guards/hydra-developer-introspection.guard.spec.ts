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

  