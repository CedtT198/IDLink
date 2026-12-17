Jwt.strategy.spec
 · TS
import { generateKeyPairSync } from 'node:crypto';
import { sign, SignOptions } from 'jsonwebtoken';
import * as jwksRsa from 'jwks-rsa';
import { JwtStrategy } from './jwt.strategy';
 
// Aucun appel réseau vers Hydra : le fournisseur de clé est simulé.
jest.mock('jwks-rsa', () => ({ passportJwtSecret: jest.fn() }));

