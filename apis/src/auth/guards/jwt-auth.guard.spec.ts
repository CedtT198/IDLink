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
