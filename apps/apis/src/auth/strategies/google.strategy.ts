// auth/strategies/google.strategy.ts
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-google-oauth20';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
    constructor() {
        super({
            clientID: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
            callbackURL: process.env.GOOGLE_CALLBACK_URL!,
            scope: ['email', 'profile'],
        });
    }

    async validate(accessToken: string, refreshToken: string, profile: any) {
        const { id, emails, name, photos } = profile;
        return {
            provider: 'google',
            providerId: id,
            email: emails?.[0]?.value,
            emailVerified: emails?.[0]?.verified ?? false,
            firstName: name?.givenName,
            lastName: name?.familyName,
            avatarUrl: photos?.[0]?.value,
        };
    }

    // async validate(
    //     accessToken: string,
    //     refreshToken: string,
    //     profile: any,
    //     done: VerifyCallback,
    // ): Promise<void> {
    //     const { id, emails, name, photos } = profile;
    //     const externalProfile = {
    //         provider: 'google',
    //         providerId: id,
    //         email: emails?.[0]?.value,
    //         emailVerified: emails?.[0]?.verified ?? false,
    //         firstName: name?.givenName,
    //         lastName: name?.familyName,
    //         avatarUrl: photos?.[0]?.value,
    //     };
    //     done(null, externalProfile);
    // }
}