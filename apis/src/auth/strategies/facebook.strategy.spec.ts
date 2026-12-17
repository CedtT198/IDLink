import passport from 'passport';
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
 


    