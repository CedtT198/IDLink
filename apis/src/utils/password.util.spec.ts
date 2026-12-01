import { describe, expect, it, jest } from '@jest/globals';
import { hashPassword, verifyPassword } from './password.util';

// Argon2id with 64 MiB of memory is intentionally slow: give each test some room.
jest.setTimeout(30_000);

describe('password utilities', () => {
  describe('hashPassword', () => {
    it('produces an argon2id hash with the configured cost parameters', async () => {
      const hash = await hashPassword('S3cret!pass');
      expect(hash.startsWith('$argon2id$')).toBe(true);
      expect(hash).toContain('m=65536,t=3,p=1');
    });

    it('never contains the plain password', async () => {
      const hash = await hashPassword('S3cret!pass');
      expect(hash).not.toContain('S3cret!pass');
    });

    it('uses a random salt so the same password hashes differently each time', async () => {
      const [a, b] = await Promise.all([hashPassword('same-password'), hashPassword('same-password')]);
      expect(a).not.toBe(b);
    });
  });
