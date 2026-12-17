import { describe, expect, it, jest, beforeEach, afterEach } from '@jest/globals';
import { generateKeyPairSync } from 'node:crypto';
import { sign, SignOptions } from 'jsonwebtoken';
import * as jwksRsa from 'jwks-rsa';
import { JwtStrategy } from './jwt.strategy';
 
// Aucun appel réseau vers Hydra : le fournisseur de clé est simulé.
jest.mock('jwks-rsa', () => ({ passportJwtSecret: jest.fn() }));


const { publicKey, privateKey } = generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});
 
const ISSUER = 'http://hydra.test/';
 
describe('JwtStrategy', () => {
    const originalEnv = process.env;
    const passportJwtSecret = jwksRsa.passportJwtSecret as jest.Mock;
    let strategy: JwtStrategy;
 
    beforeEach(() => {
        process.env = { ...originalEnv, HYDRA_PUBLIC_URL: 'http://hydra.test' };
        passportJwtSecret.mockReset();
        passportJwtSecret.mockReturnValue(
            (_req: unknown, _token: string, done: (err: Error | null, key: string) => void) =>
                done(null, publicKey),
        );
        strategy = new JwtStrategy();
    });
 
    afterEach(() => {
        process.env = originalEnv;
    });
 
    const signToken = (options: SignOptions = {}) =>
        sign({ sub: 'user-1', roles: ['admin'] }, privateKey, {
            algorithm: 'RS256',
            issuer: ISSUER,
            expiresIn: '5m',
            ...options,
        });
 
    const authenticate = (authorization?: string) =>
        new Promise<{ user?: unknown; failure?: string }>((resolve, reject) => {
            const runner = Object.create(strategy);
            runner.success = (user: unknown) => resolve({ user });
            runner.fail = (info: Error) => resolve({ failure: info.message });
            runner.error = reject;
            runner.authenticate({ headers: { authorization } });
        });
 
    it('configure la récupération des clés JWKS', () => {
        expect(passportJwtSecret).toHaveBeenCalledWith({
            cache: true,
            rateLimit: true,
            jwksRequestsPerMinute: 5,
            jwksUri: 'http://hydra:4444/.well-known/jwks.json',
        });
    });
 
    
    describe('authentification', () => {
        it('accepte un jeton RS256 valide', async () => {
            await expect(authenticate(`Bearer ${signToken()}`)).resolves.toEqual({
                user: { sub: 'user-1', roles: ['admin'] },
            });
        });
 
        it('rejette une requête sans jeton', async () => {
            await expect(authenticate()).resolves.toEqual({ failure: 'No auth token' });
        });
 
        it('rejette un jeton expiré', async () => {
            await expect(authenticate(`Bearer ${signToken({ expiresIn: -10 })}`)).resolves.toEqual({
                failure: 'jwt expired',
            });
        });
 
        it('rejette un mauvais émetteur', async () => {
            const token = signToken({ issuer: 'http://pirate.test/' });
 
            const { failure } = await authenticate(`Bearer ${token}`);
 
            expect(failure).toContain('jwt issuer invalid');
        });
 
        it('rejette un autre algorithme que RS256', async () => {
            const token = signToken({ algorithm: 'RS512' });
 
            await expect(authenticate(`Bearer ${token}`)).resolves.toEqual({
                failure: 'invalid algorithm',
            });
        });
    });
 
        describe('validate', () => {
        it('donne la priorité à ext.roles', async () => {
            const payload = { sub: 'u', ext: { roles: ['admin'] }, roles: ['user'] };
 
            await expect(strategy.validate(payload)).resolves.toEqual({ sub: 'u', roles: ['admin'] });
        });
 
        it('utilise roles sans ext', async () => {
            await expect(strategy.validate({ sub: 'u', roles: ['user'] })).resolves.toEqual({
                sub: 'u',
                roles: ['user'],
            });
        });
 
        it('utilise roles si ext ne contient pas de rôles', async () => {
            const payload = { sub: 'u', ext: {}, roles: ['user'] };
 
            await expect(strategy.validate(payload)).resolves.toEqual({ sub: 'u', roles: ['user'] });
        });
 
        it('retourne un tableau vide sans aucun rôle', async () => {
            await expect(strategy.validate({ sub: 'u' })).resolves.toEqual({ sub: 'u', roles: [] });
        });
    });
});
 
