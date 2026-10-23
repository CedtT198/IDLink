import { DEFAULT_RATE_LIMIT, RATE_LIMITS } from './rate-limit';

describe('rate limit policy', () => {
  it('defines a default limiter with positive limits and durations', () => {
    expect(DEFAULT_RATE_LIMIT.limit).toBeGreaterThan(0);
    expect(DEFAULT_RATE_LIMIT.ttl).toBeGreaterThan(0);
    expect(DEFAULT_RATE_LIMIT.blockDuration).toBeGreaterThan(0);
  });
  it.each(Object.entries(RATE_LIMITS))('%s has valid positive values', (_name, preset) => {
    expect(preset.limit).toBeGreaterThan(0);
    expect(preset.ttl).toBeGreaterThan(0);
    expect(preset.blockDuration).toBeGreaterThan(0);
  });
  it('keeps login brute-force limits stricter than general read limits', () => {
    expect(RATE_LIMITS.LOGIN.limit).toBeLessThan(RATE_LIMITS.READ.limit);
    expect(RATE_LIMITS.LOGIN.blockDuration).toBeGreaterThan(RATE_LIMITS.LOGIN.ttl);
  });
  it('defines dedicated presets for sensitive auth and token endpoints', () => {
    expect(RATE_LIMITS.PASSWORD_RESET_REQUEST).toBeDefined();
    expect(RATE_LIMITS.TOKEN_REFRESH).toBeDefined();
    expect(RATE_LIMITS.TOKEN_REVOKE).toBeDefined();
    expect(RATE_LIMITS.SIGNUP).toBeDefined();
  });
});
