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