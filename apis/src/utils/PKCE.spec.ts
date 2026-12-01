import { describe, expect, it } from '@jest/globals';
import { generateCodeChallenge, generateRandomString } from './PKCE';

const BASE64URL = /^[A-Za-z0-9_-]+$/;

describe('PKCE helpers', () => {
  describe('generateRandomString', () => {
    it('returns a 43-char base64url string by default (32 random bytes)', () => {
      const value = generateRandomString();
      expect(value).toHaveLength(43);
      expect(value).toMatch(BASE64URL);
    });

    it.each([
      [16, 22],
      [32, 43],
      [64, 86],
    ])('encodes %i random bytes into %i base64url chars', (bytes, expectedLength) => {
      expect(generateRandomString(bytes)).toHaveLength(expectedLength);
    });
    
    it('never emits padding or non URL-safe characters', () => {
      // 31, 32 and 33 bytes exercise every base64 padding case (1, 2 and 0 "=" chars)
      for (let i = 0; i < 200; i++) {
        for (const bytes of [31, 32, 33]) {
          expect(generateRandomString(bytes)).not.toMatch(/[+/=]/);
        }
      }
    });
    
    it('produces different values on each call', () => {
      const values = new Set(Array.from({ length: 100 }, () => generateRandomString()));
      expect(values.size).toBe(100);
    });

    it('returns an empty string for a zero length', () => {
      expect(generateRandomString(0)).toBe('');
    });
  });
  
  describe('generateCodeChallenge', () => {
    it('matches the RFC 7636 appendix B test vector', async () => {
      await expect(generateCodeChallenge('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk')).resolves.toBe(
        'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
      );
    });

    it('is deterministic for the same verifier', async () => {
      const verifier = generateRandomString();
      expect(await generateCodeChallenge(verifier)).toBe(await generateCodeChallenge(verifier));
    });

    it('returns a 43-char base64url string (SHA-256 digest, no padding)', async () => {
      const challenge = await generateCodeChallenge(generateRandomString());
      expect(challenge).toHaveLength(43);
      expect(challenge).toMatch(BASE64URL);
    });

    it('returns different challenges for different verifiers', async () => {
      expect(await generateCodeChallenge('verifier-a')).not.toBe(await generateCodeChallenge('verifier-b'));
    });

    it('hashes the empty string to the well-known SHA-256 digest', async () => {
      await expect(generateCodeChallenge('')).resolves.toBe('47DEQpj8HBSa-_TImW-5JCeuQeRkm5NMpJWZG3hSuFU');
    });
  });
});
