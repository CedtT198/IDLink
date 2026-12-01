import { ExecutionContext, Logger } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AppThrottlerGuard } from './app-throttler.guard';

function makeContext(req: Record<string, unknown>) {
  return { switchToHttp: () => ({ getRequest: () => req }) } as unknown as ExecutionContext;
}
