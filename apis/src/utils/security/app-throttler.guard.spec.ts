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
  
  describe('throwThrottlingException', () => {
    const detail = { tracker: '203.0.113.7', totalHits: 6, limit: 5, isBlocked: true } as any;
    const call = (ctx: ExecutionContext) => (guard as any).throwThrottlingException(ctx, detail) as Promise<void>;

    it('logs the offending request with route, ip, hits and block state', async () => {
      await call(makeContext({ method: 'POST', route: { path: '/auth/login' }, path: '/auth/login' }));

      expect(warnSpy).toHaveBeenCalledTimes(1);
      expect(warnSpy).toHaveBeenCalledWith('429 POST /auth/login ip=203.0.113.7 hits=6/5 blocked=true');
    });

    it('prefers the route pattern over the raw path (no ids in logs)', async () => {
      await call(makeContext({ method: 'GET', route: { path: '/users/:id' }, path: '/users/123' }));

      expect(String(warnSpy.mock.calls[0][0])).toContain('/users/:id');
      expect(String(warnSpy.mock.calls[0][0])).not.toContain('/users/123');
    });

    it('uses the raw path when no route is matched', async () => {
      await call(makeContext({ method: 'GET', path: '/nope' }));

      expect(String(warnSpy.mock.calls[0][0])).toContain('GET /nope');
    });

    it('delegates to the parent implementation with the same arguments', async () => {
      const ctx = makeContext({ method: 'GET', path: '/x' });

      await call(ctx);

      expect(superThrow).toHaveBeenCalledWith(ctx, detail);
    });

    it('lets the parent exception propagate', async () => {
      superThrow.mockRejectedValue(new Error('ThrottlerException: Too Many Requests'));

      await expect(call(makeContext({ method: 'GET', path: '/x' }))).rejects.toThrow('Too Many Requests');
    });
  });
});
