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

  describe('verifyPassword', () => {
    it('accepts the correct password', async () => {
      const hash = await hashPassword('S3cret!pass');
      await expect(verifyPassword(hash, 'S3cret!pass')).resolves.toBe(true);
    });

    it('rejects a wrong password', async () => {
      const hash = await hashPassword('S3cret!pass');
      await expect(verifyPassword(hash, 'S3cret!pasS')).resolves.toBe(false);
    });

    it('is case and whitespace sensitive', async () => {
      const hash = await hashPassword('Password');
      await expect(verifyPassword(hash, 'password')).resolves.toBe(false);
      await expect(verifyPassword(hash, 'Password ')).resolves.toBe(false);
    });

    it('supports unicode passwords', async () => {
      const hash = await hashPassword('pässwörd-密码-🔐');
      await expect(verifyPassword(hash, 'pässwörd-密码-🔐')).resolves.toBe(true);
    });

    it.each(['', 'not-a-hash', '$argon2id$garbage', '$2b$10$abcdefghijklmnopqrstuuabcdefghijklmnopqrstuvwxyz0123456'])(
      'returns false instead of throwing for a malformed hash: %p',
      async (badHash) => {
        await expect(verifyPassword(badHash, 'whatever')).resolves.toBe(false);
      },
    );
  });
});
