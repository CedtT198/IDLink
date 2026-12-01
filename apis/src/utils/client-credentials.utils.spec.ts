import { describe, expect, it } from '@jest/globals';
import { generateClientId, generateClientSecret } from './client-credentials.utils';

describe('client credentials generators', () => {
  describe('generateClientId', () => {
    it('is prefixed with cid_ followed by 32 hex chars (16 bytes)', () => {
      expect(generateClientId()).toMatch(/^cid_[0-9a-f]{32}$/);
    });
    
    it('is unique across calls', () => {
      const ids = new Set(Array.from({ length: 500 }, () => generateClientId()));
      expect(ids.size).toBe(500);
    });
  });