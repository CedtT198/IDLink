Jwt.strategy.spec
 · TS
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
 