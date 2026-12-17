Google.strategy.spec
 · TS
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
 

