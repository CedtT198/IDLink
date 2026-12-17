import passport from 'passport';
import { describe, expect, it, jest, beforeEach, afterEach } from '@jest/globals';
import { Profile } from 'passport-facebook';
import { FacebookStrategy } from './facebook.strategy';

const buildProfile = (overrides: Partial<Profile> = {}): Profile =>
    ({
        id: 'fb-123',
        displayName: 'Jean Dupont',
        emails: [{ value: 'jean@example.com' }],
        name: { givenName: 'Jean', familyName: 'Dupont' },
        photos: [{ value: 'https://example.com/avatar.jpg' }],
        ...overrides,
    }) as Profile;

describe('FacebookStrategy', () => {
    const originalEnv = process.env;

    beforeEach(() => {
        process.env = {
            ...originalEnv,
            FACEBOOK_APP_ID: 'app-id',
            FACEBOOK_APP_SECRET: 'app-secret',
            FACEBOOK_CALLBACK_URL: 'http://localhost:3000/auth/facebook/callback',
        };
    });

    afterEach(() => {
        process.env = originalEnv;
        jest.restoreAllMocks();
    });

    describe('constructor', () => {
        it('configure la stratégie avec les variables d’environnement', () => {
            const strategy = new FacebookStrategy() as any;

            expect(strategy._oauth2._clientId).toBe('app-id');
            expect(strategy._oauth2._clientSecret).toBe('app-secret');
            expect(strategy._callbackURL).toBe('http://localhost:3000/auth/facebook/callback');
            expect(strategy._profileFields).toEqual(['id', 'emails', 'name', 'displayName']);
        });

        it('s’enregistre dans passport sous le nom "facebook"', () => {
            const useSpy = jest.spyOn(passport, 'use');

            const strategy = new FacebookStrategy();

            expect(useSpy).toHaveBeenCalledWith('facebook', strategy);
        });

        it('échoue si FACEBOOK_APP_ID est absent', () => {
            delete process.env.FACEBOOK_APP_ID;

            expect(() => new FacebookStrategy()).toThrow(TypeError);
        });
    });

    describe('validate', () => {
        const run = (profile: Profile) => new FacebookStrategy().validate('access', 'refresh', profile);

        it('convertit un profil complet', async () => {
            const profile = buildProfile();

            await expect(run(profile)).resolves.toEqual({
                provider: 'facebook',
                providerId: 'fb-123',
                email: 'jean@example.com',
                emailVerified: false,
                firstName: 'Jean',
                lastName: 'Dupont',
                avatarUrl: 'https://example.com/avatar.jpg',
                rawProfile: profile,
            });
        });

        it('retourne undefined quand emails, name et photos sont absents', async () => {
            const result = await run(
                buildProfile({ emails: undefined, name: undefined, photos: undefined }),
            );

            expect(result.email).toBeUndefined();
            expect(result.firstName).toBeUndefined();
            expect(result.lastName).toBeUndefined();
            expect(result.avatarUrl).toBeUndefined();
        });

        it('retourne undefined quand emails et photos sont vides', async () => {
            const result = await run(buildProfile({ emails: [], photos: [] }));

            expect(result.email).toBeUndefined();
            expect(result.avatarUrl).toBeUndefined();
        });

        it('n’expose pas les jetons OAuth', async () => {
            const result = await run(buildProfile());

            expect(JSON.stringify(result)).not.toMatch(/access|refresh/);
        });
    });
});