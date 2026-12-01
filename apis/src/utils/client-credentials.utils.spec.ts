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
  
  describe('generateClientSecret', () => {
    it('is prefixed with cs_ followed by 43 base64url chars (32 bytes)', () => {
      expect(generateClientSecret()).toMatch(/^cs_[A-Za-z0-9_-]{43}$/);
    });
    
    it('is unique across calls', () => {
      const secrets = new Set(Array.from({ length: 500 }, () => generateClientSecret()));
      expect(secrets.size).toBe(500);
    });
    
    it('is never derived from the client id', () => {
      expect(generateClientSecret()).not.toContain(generateClientId());
    });
  });
});
