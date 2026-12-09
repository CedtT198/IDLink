import { UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { HYDRA_DEVELOPER_SERVICE, HYDRA_PUBLIC_SERVICE } from '../../hydra/hydra.module';
import { HydraDeveloperIntrospectionGuard } from './hydra-developer-introspection.guard';

function ctx(request: any) {
  return { switchToHttp: () => ({ getRequest: () => request }) } as any;
}

