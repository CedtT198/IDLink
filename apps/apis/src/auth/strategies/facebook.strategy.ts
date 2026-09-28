import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, Profile } from 'passport-facebook';

@Injectable()
export class FacebookStrategy extends PassportStrategy(Strategy, 'facebook') {
    constructor() {
        super({
            clientID: process.env.FACEBOOK_APP_ID!,
            clientSecret: process.env.FACEBOOK_APP_SECRET!,
            callbackURL: process.env.FACEBOOK_CALLBACK_URL!,
            profileFields: ['id', 'emails', 'name', 'displayName'],
        });
    }

    async validate(accessToken: string, refreshToken: string, profile: Profile) {
        return {
            provider: 'facebook',
            providerId: profile.id,
            email: profile.emails?.[0]?.value,
            emailVerified: false,
            firstName: profile.name?.givenName,
            lastName: profile.name?.familyName,
            avatarUrl: profile.photos?.[0]?.value,
            rawProfile: profile,
        };
    }
}