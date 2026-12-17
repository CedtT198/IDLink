import { describe, expect, it, jest, beforeEach, afterEach } from '@jest/globals';
import passport from 'passport';
import { Profile } from 'passport-google-oauth20';
import { GoogleStrategy } from './google.strategy';

const buildProfile = (overrides: Partial<Profile> = {}): Profile =>
    ({
        id: 'g-123',
        displayName: 'Jean Dupont',
        emails: [{ value: 'jean@example.com', verified: true }],
        name: { givenName: 'Jean', familyName: 'Dupont' },
        photos: [{ value: 'https://example.com/avatar.jpg' }],
        ...overrides,
    }) as Profile;

describe('GoogleStrategy', () => {
    const originalEnv = process.env;

    beforeEach(() => {
        process.env = {
            ...originalEnv,
            GOOGLE_CLIENT_ID: 'client-id',
            GOOGLE_CLIENT_SECRET: 'client-secret',
            GOOGLE_CALLBACK_URL: 'http://localhost:3000/auth/google/callback',
        };
    });

    afterEach(() => {
        process.env = originalEnv;
        jest.restoreAllMocks();
    });

    describe('constructor', () => {
        it('configure la stratégie avec les variables d’environnement', () => {
            const strategy = new GoogleStrategy() as any;

            expect(strategy._oauth2._clientId).toBe('client-id');
            expect(strategy._oauth2._clientSecret).toBe('client-secret');
            expect(strategy._callbackURL).toBe('http://localhost:3000/auth/google/callback');
            expect(strategy._scope).toEqual(['email', 'profile']);
        });

        it('s’enregistre dans passport sous le nom "google"', () => {
            const useSpy = jest.spyOn(passport, 'use');

            const strategy = new GoogleStrategy();

            expect(useSpy).toHaveBeenCalledWith('google', strategy);
        });

        it('échoue si GOOGLE_CLIENT_ID est absent', () => {
            delete process.env.GOOGLE_CLIENT_ID;

            expect(() => new GoogleStrategy()).toThrow(TypeError);
        });
    });

    describe('validate', () => {
        const run = (profile: Profile) => new GoogleStrategy().validate('access', 'refresh', profile);

        it('convertit un profil complet', async () => {
            const profile = buildProfile();

            await expect(run(profile)).resolves.toEqual({
                provider: 'google',
                providerId: 'g-123',
                email: 'jean@example.com',
                emailVerified: true,
                firstName: 'Jean',
                lastName: 'Dupont',
                avatarUrl: 'https://example.com/avatar.jpg',
                rawProfile: profile,
            });
        });

        it('conserve emailVerified à false pour un e-mail non vérifié', async () => {
            const result = await run(
                buildProfile({ emails: [{ value: 'jean@example.com', verified: false }] }),
            );

            expect(result.emailVerified).toBe(false);
        });

        it('gère l’absence de emails, name et photos', async () => {
            const result = await run(
                buildProfile({ emails: undefined, name: undefined, photos: undefined }),
            );

            expect(result.email).toBeUndefined();
            expect(result.emailVerified).toBe(false);
            expect(result.firstName).toBeUndefined();
            expect(result.lastName).toBeUndefined();
            expect(result.avatarUrl).toBeUndefined();
        });

        it('gère des tableaux emails et photos vides', async () => {
            const result = await run(buildProfile({ emails: [], photos: [] }));

            expect(result.email).toBeUndefined();
            expect(result.emailVerified).toBe(false);
            expect(result.avatarUrl).toBeUndefined();
        });

        it('n’expose pas les jetons OAuth', async () => {
            const result = await run(buildProfile());

            expect(JSON.stringify(result)).not.toMatch(/access|refresh/);
        });
    });
});