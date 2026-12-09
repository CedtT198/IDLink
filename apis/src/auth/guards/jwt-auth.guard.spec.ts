import { UnauthorizedException } from '@nestjs/common';
import passport from 'passport';
import { afterEach, describe, expect, it } from '@jest/globals';
import { JwtAuthGuard } from './jwt-auth.guard';

/**
 * Runs the guard against a real passport instance with a stub strategy registered under the name
 * 'jwt', so what is tested is the guard wiring (strategy name, user exposure, error mapping),
 * not the JWT parsing, which belongs to JwtStrategy.
 */
function ctx(request: any) {
  return { switchToHttp: () => ({ getRequest: () => request, getResponse: () => ({}) }) } as any;
}

const useJwtStrategy = (authenticate: (this: any, req: any) => void) =>
  passport.use('jwt', { name: 'jwt', authenticate } as any);


describe('JwtAuthGuard', () => {
  afterEach(() => {
    passport.unuse('jwt');
  });

  it('lets the request through and exposes the authenticated user when the jwt strategy succeeds', async () => {
    const seen: any[] = [];
    useJwtStrategy(function (req) {
      seen.push(req.headers.authorization);
      this.success({ idUser: 'user-1' }, { scope: 'openid' });
    });
    const request: any = { headers: { authorization: 'Bearer tok-1' } };

    await expect(new JwtAuthGuard().canActivate(ctx(request))).resolves.toBe(true);

    expect(request.user).toEqual({ idUser: 'user-1' });
    expect(seen).toEqual(['Bearer tok-1']);
  });


  it('throws UnauthorizedException and leaves the request anonymous when the strategy rejects the token', async () => {
    useJwtStrategy(function () {
      this.fail('No auth token', 401);
    });
    const request: any = { headers: {} };

    await expect(new JwtAuthGuard().canActivate(ctx(request))).rejects.toThrow(UnauthorizedException);

    expect(request.user).toBeUndefined();
  });


  it('rethrows an error raised by the strategy instead of masking it as a 401', async () => {
    const failure = new Error('secretOrKey is missing');
    useJwtStrategy(function () {
      this.error(failure);
    });

    await expect(new JwtAuthGuard().canActivate(ctx({ headers: {} }))).rejects.toBe(failure);
  });


  it("relies on the strategy registered under the name 'jwt'", async () => {
    // nothing registered under 'jwt': passport itself complains about the unknown strategy
    await expect(new JwtAuthGuard().canActivate(ctx({ headers: {} }))).rejects.toThrow('Unknown authentication strategy "jwt"');
  });
});