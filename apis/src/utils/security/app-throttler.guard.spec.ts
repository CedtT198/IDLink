import { ExecutionContext, Logger } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AppThrottlerGuard } from './app-throttler.guard';

function makeContext(req: Record<string, unknown>) {
  return { switchToHttp: () => ({ getRequest: () => req }) } as unknown as ExecutionContext;
}

describe('AppThrottlerGuard', () => {
  let guard: AppThrottlerGuard;
  let warnSpy: ReturnType<typeof jest.spyOn>;
  let superThrow: ReturnType<typeof jest.spyOn>;

  beforeEach(() => {
    guard = new AppThrottlerGuard({ throttlers: [] } as any, {} as any, {} as any);
    warnSpy = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    // Parent behaviour (building the 429 ThrottlerException) belongs to @nestjs/throttler, not to this class.
    superThrow = jest.spyOn(ThrottlerGuard.prototype as any, 'throwThrottlingException').mockResolvedValue(undefined);
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('getTracker', () => {
    const tracker = (req: Record<string, unknown>) => (guard as any).getTracker(req) as Promise<string>;

    it('identifies the client by req.ip', async () => {
      await expect(tracker({ ip: '203.0.113.7', socket: { remoteAddress: '10.0.0.1' } })).resolves.toBe('203.0.113.7');
    });

    it('falls back to the socket address when req.ip is missing', async () => {
      await expect(tracker({ socket: { remoteAddress: '10.0.0.1' } })).resolves.toBe('10.0.0.1');
    });

    it('falls back to "unknown" when nothing identifies the client', async () => {
      await expect(tracker({})).resolves.toBe('unknown');
      await expect(tracker({ socket: {} })).resolves.toBe('unknown');
    });
  });
  