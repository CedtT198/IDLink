import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import * as jwksRsa from 'jwks-rsa';

// used for
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false, // vérifie l'expiration
      algorithms: ['RS256'],
      issuer: 'http://localhost:4444/', // vérifie que le token vient bien de TON Hydra
      secretOrKeyProvider: jwksRsa.passportJwtSecret({
        cache: true,
        rateLimit: true,
        jwksRequestsPerMinute: 5,
        jwksUri: 'http://hydra:4444/.well-known/jwks.json', // nom du service docker
      }),
    });
  }

  async validate(payload: any) {
    // Ici la signature ET l'expiration ont DÉJÀ été vérifiées par passport-jwt.
    // Ce qu'on retourne devient `req.user`.
    return {
      sub: payload.sub,
      roles: payload.ext?.roles ?? payload.roles ?? [],
    };
  }
}