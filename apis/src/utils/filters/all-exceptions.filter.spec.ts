import { ArgumentsHost, BadRequestException, ForbiddenException, HttpException, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AllExceptionsFilter } from './all-exceptions.filter';

function makeHttpContext(overrides: { headersSent?: boolean } = {}) {
  const res: any = { headersSent: overrides.headersSent ?? false };
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  const req = { method: 'POST', path: '/auth/login', url: '/auth/login?next=%2Fhome' };
  const host = {
    switchToHttp: () => ({ getResponse: () => res, getRequest: () => req }),
  } as unknown as ArgumentsHost;
  return { host, res, req };
}

