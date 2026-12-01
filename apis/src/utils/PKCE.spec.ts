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