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
 