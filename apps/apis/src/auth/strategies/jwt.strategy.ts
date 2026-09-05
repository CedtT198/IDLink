import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import * as jwksRsa from 'jwks-rsa';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor() {
        const hydraAdminUrl = process.env.HYDRA_PUBLIC_URL;
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            algorithms: ['RS256'],
            issuer: `${hydraAdminUrl}/`,
            secretOrKeyProvider: jwksRsa.passportJwtSecret({
                cache: true,
                rateLimit: true,
                jwksRequestsPerMinute: 5,
                jwksUri: 'http://hydra:4444/.well-known/jwks.json', // nom du service docker
            }),
        });
    }

    async validate(payload: any) {
        return {
            sub: payload.sub,
            roles: payload.ext?.roles ?? payload.roles ?? [],
        };
    }
}