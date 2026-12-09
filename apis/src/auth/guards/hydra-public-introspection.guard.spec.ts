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

  