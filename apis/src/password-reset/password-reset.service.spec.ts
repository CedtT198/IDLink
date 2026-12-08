import { createHash, createHmac } from 'crypto';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DEFAULT_PASSWORD_RESET_EMAIL_TEMPLATE } from '../design/email-template/email-template.model';
import { PasswordResetService } from './password-reset.service';

const SECRET = 'test-signing-secret';
const FRONT_URL = 'https://dash.test';
const NOW = 1_800_000_000_000;
const DEFAULT_TTL_MS = 3 * 60 * 1000;

/** Builds a token exactly like the service does, so tests can forge variants of it. */
const base64url = (value: string) => Buffer.from(value).toString('base64url');
const signature = (body: string, secret = SECRET) => createHmac('sha256', secret).update(body).digest('base64url');
const makeToken = (payload: unknown, secret = SECRET) => {
  const body = base64url(JSON.stringify(payload));
  return `${body}.${signature(body, secret)}`;
};
const validPayload = (overrides: Record<string, unknown> = {}) => ({
  sub: 'dev-1',
  purpose: 'password_reset',
  exp: NOW + 60_000,
  ...overrides,
});

describe('PasswordResetService', () => {
  const dev = { idDeveloper: 'dev-1', email: 'dev@acme.test', firstName: 'Dev', name: 'One' };
  const originalTtl = process.env.PASSWORD_RESET_TOKEN_TTL;

  let configValues: Record<string, string | undefined>;
  let config: any;
  let mail: any;
  let logs: any;
  let devService: any;
  let credentials: any;
  let sessionStore: any;

  const build = () => new PasswordResetService(config, mail, logs, devService, credentials, sessionStore);
  const serialisedLogs = () => JSON.stringify(logs.record.mock.calls);

  /** The reset token embedded in the link of the first email that was sent. */
  const tokenFromEmail = () => {
    const { text } = mail.send.mock.calls[0][0];
    return decodeURIComponent(/reset-password\?token=(\S+)/.exec(text)![1]);
  };
  const payloadOf = (token: string) => JSON.parse(Buffer.from(token.split('.')[0], 'base64url').toString());

  beforeEach(() => {
    delete process.env.PASSWORD_RESET_TOKEN_TTL;
    jest.spyOn(Date, 'now').mockReturnValue(NOW);
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);

    configValues = { EMAIL_VERIFICATION_SECRET: SECRET, DASHBOARD_FRONT_URL: FRONT_URL };
    config = {
      get: jest.fn((key: string) => configValues[key]),
      getOrThrow: jest.fn((key: string) => {
        if (configValues[key] === undefined) throw new Error(`Configuration key "${key}" does not exist`);
        return configValues[key];
      }),
    };
    mail = { send: jest.fn<(options: any) => Promise<void>>().mockResolvedValue(undefined) };
    logs = { record: jest.fn(() => Promise.resolve()) };
    devService = { findByEmail: jest.fn<(email: string) => Promise<any>>() };
    credentials = { setDevPassword: jest.fn<(id: string, password: string) => Promise<void>>().mockResolvedValue(undefined) };
    sessionStore = { client: { set: jest.fn<(...args: any[]) => Promise<string | null>>().mockResolvedValue('OK') } };
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (originalTtl === undefined) delete process.env.PASSWORD_RESET_TOKEN_TTL;
    else process.env.PASSWORD_RESET_TOKEN_TTL = originalTtl;
  });

  describe('requestReset', () => {
    it('does nothing and reveals nothing when the email is unknown', async () => {
      devService.findByEmail.mockResolvedValue(null);

      await expect(build().requestReset('ghost@acme.test')).resolves.toBeUndefined();

      expect(mail.send).not.toHaveBeenCalled();
      expect(logs.record).not.toHaveBeenCalled();
    });

    it('emails a reset link to the developer and logs a success', async () => {
      devService.findByEmail.mockResolvedValue(dev);

      await expect(build().requestReset('dev@acme.test')).resolves.toBeUndefined();

      expect(devService.findByEmail).toHaveBeenCalledWith('dev@acme.test');
      expect(mail.send).toHaveBeenCalledTimes(1);
      const email = mail.send.mock.calls[0][0];
      expect(email.to).toBe('dev@acme.test');
      expect(email.subject).toBe(DEFAULT_PASSWORD_RESET_EMAIL_TEMPLATE.content.subject);
      expect(email.html).toContain(`${FRONT_URL}/reset-password?token=`);
      expect(email.text).toContain(`${FRONT_URL}/reset-password?token=`);
      expect(email.text).toContain('dev@acme.test');
      expect(logs.record).toHaveBeenCalledWith({
        status: 'SUCCESS',
        type: 'SYSTEM',
        description: 'Sent password reset email to "dev@acme.test"',
        entityType: 'developers',
        entityId: 'dev-1',
        idDeveloper: 'dev-1',
      });
    });

    it('signs a token bound to the developer, scoped to password reset, valid for 3 minutes by default', async () => {
      devService.findByEmail.mockResolvedValue(dev);

      await build().requestReset('dev@acme.test');

      const token = tokenFromEmail();
      const [body, sig] = token.split('.');
      expect(sig).toBe(signature(body));
      expect(payloadOf(token)).toEqual({ sub: 'dev-1', purpose: 'password_reset', exp: NOW + DEFAULT_TTL_MS });
    });

    it('honours PASSWORD_RESET_TOKEN_TTL (in minutes)', async () => {
      process.env.PASSWORD_RESET_TOKEN_TTL = '10';
      devService.findByEmail.mockResolvedValue(dev);

      await build().requestReset('dev@acme.test');

      expect(payloadOf(tokenFromEmail()).exp).toBe(NOW + 10 * 60 * 1000);
    });

    it('falls back to the local dashboard URL when DASHBOARD_FRONT_URL is not configured', async () => {
      delete configValues.DASHBOARD_FRONT_URL;
      devService.findByEmail.mockResolvedValue(dev);

      await build().requestReset('dev@acme.test');

      expect(mail.send.mock.calls[0][0].text).toContain('http://localhost:5173/reset-password?token=');
    });

    it('still sends the email for a developer without first name or name', async () => {
      devService.findByEmail.mockResolvedValue({ idDeveloper: 'dev-2', email: 'anon@acme.test', firstName: null, name: null });

      await build().requestReset('anon@acme.test');

      expect(mail.send).toHaveBeenCalledWith(expect.objectContaining({ to: 'anon@acme.test' }));
    });

    it('does not write the token into the audit log', async () => {
      devService.findByEmail.mockResolvedValue(dev);

      await build().requestReset('dev@acme.test');

      expect(serialisedLogs()).not.toContain(tokenFromEmail());
    });

    it('swallows a mail failure (same outcome as for an unknown email) and logs it', async () => {
      devService.findByEmail.mockResolvedValue(dev);
      mail.send.mockRejectedValue(new Error('SMTP down'));

      await expect(build().requestReset('dev@acme.test')).resolves.toBeUndefined();

      expect(logs.record).toHaveBeenCalledTimes(1);
      expect(logs.record).toHaveBeenCalledWith({
        status: 'FAILURE',
        type: 'SYSTEM',
        description: 'Failed to send password reset email to "dev@acme.test"',
        entityType: 'developers',
        entityId: 'dev-1',
        idDeveloper: 'dev-1',
        metadata: { error: 'SMTP down' },
      });
    });

    it('sends nothing and logs a failure when the signing secret is missing', async () => {
      delete configValues.EMAIL_VERIFICATION_SECRET;
      devService.findByEmail.mockResolvedValue(dev);

      await expect(build().requestReset('dev@acme.test')).resolves.toBeUndefined();

      expect(mail.send).not.toHaveBeenCalled();
      expect(logs.record).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'FAILURE',
          metadata: { error: expect.stringContaining('EMAIL_VERIFICATION_SECRET') },
        }),
      );
    });
  });

  describe('resetPassword', () => {
    /** Rejection must leave everything untouched: no token burned, no password changed. */
    const expectRejected = async (attempt: Promise<unknown>, message: string) => {
      await expect(attempt).rejects.toThrow(message);
      expect(sessionStore.client.set).not.toHaveBeenCalled();
      expect(credentials.setDevPassword).not.toHaveBeenCalled();
    };

    it('sets the new password for the token subject and returns the login URL', async () => {
      const token = makeToken(validPayload());

      await expect(build().resetPassword(token, 'new-pw')).resolves.toBe(`${FRONT_URL}/login`);

      expect(credentials.setDevPassword).toHaveBeenCalledWith('dev-1', 'new-pw');
    });

    it('falls back to the local dashboard URL when DASHBOARD_FRONT_URL is not configured', async () => {
      delete configValues.DASHBOARD_FRONT_URL;

      await expect(build().resetPassword(makeToken(validPayload()), 'new-pw')).resolves.toBe('http://localhost:5173/login');
    });

    it('marks the token as used for its remaining lifetime before changing the password', async () => {
      const token = makeToken(validPayload({ exp: NOW + 60_000 }));
      const calls: string[] = [];
      sessionStore.client.set.mockImplementation(async () => {
        calls.push('mark-used');
        return 'OK';
      });
      credentials.setDevPassword.mockImplementation(async () => {
        calls.push('set-password');
      });

      await build().resetPassword(token, 'new-pw');

      const tokenHash = createHash('sha256').update(token).digest('hex');
      expect(sessionStore.client.set).toHaveBeenCalledWith(`pwreset-used:${tokenHash}`, '1', 'EX', 60, 'NX');
      expect(calls).toEqual(['mark-used', 'set-password']);
    });

    it('rounds the used-marker TTL up and keeps it at 1 second minimum, even on the expiry boundary', async () => {
      await build().resetPassword(makeToken(validPayload({ exp: NOW + 200 })), 'new-pw');
      await build().resetPassword(makeToken(validPayload({ exp: NOW })), 'new-pw'); // exp === now is still valid

      expect(sessionStore.client.set.mock.calls[0].slice(1)).toEqual(['1', 'EX', 1, 'NX']);
      expect(sessionStore.client.set.mock.calls[1].slice(1)).toEqual(['1', 'EX', 1, 'NX']);
    });

    it('rejects a link that was already used and does not change the password', async () => {
      sessionStore.client.set.mockResolvedValue(null); // NX: key already exists

      await expect(build().resetPassword(makeToken(validPayload()), 'new-pw')).rejects.toThrow('already been used');

      expect(credentials.setDevPassword).not.toHaveBeenCalled();
    });

    it('accepts a token only once (replay protection)', async () => {
      const used = new Set<string>();
      sessionStore.client.set.mockImplementation(async (key: string) => {
        if (used.has(key)) return null;
        used.add(key);
        return 'OK';
      });
      const token = makeToken(validPayload());
      const service = build();

      await expect(service.resetPassword(token, 'first-pw')).resolves.toBe(`${FRONT_URL}/login`);
      await expect(service.resetPassword(token, 'second-pw')).rejects.toThrow('already been used');

      expect(credentials.setDevPassword).toHaveBeenCalledTimes(1);
      expect(credentials.setDevPassword).toHaveBeenCalledWith('dev-1', 'first-pw');
    });

    it('accepts the token produced by requestReset (sign and verify agree)', async () => {
      devService.findByEmail.mockResolvedValue(dev);
      const service = build();
      await service.requestReset('dev@acme.test');

      await expect(service.resetPassword(tokenFromEmail(), 'new-pw')).resolves.toBe(`${FRONT_URL}/login`);

      expect(credentials.setDevPassword).toHaveBeenCalledWith('dev-1', 'new-pw');
    });

    it('fails closed when Redis is unavailable', async () => {
      const failure = new Error('redis down');
      sessionStore.client.set.mockRejectedValue(failure);

      await expect(build().resetPassword(makeToken(validPayload()), 'new-pw')).rejects.toBe(failure);

      expect(credentials.setDevPassword).not.toHaveBeenCalled();
    });

    it('propagates a failure to store the new password', async () => {
      const failure = new Error('db down');
      credentials.setDevPassword.mockRejectedValue(failure);

      await expect(build().resetPassword(makeToken(validPayload()), 'new-pw')).rejects.toBe(failure);
    });

    it.each([undefined, null, '', 'no-dot', 'a.b.c', '.signature', 'body.'])('rejects the malformed token %p', async (token) => {
      await expectRejected(build().resetPassword(token as any, 'new-pw'), 'Malformed token.');
    });

    it('rejects a token signed with another secret', async () => {
      const token = makeToken(validPayload(), 'some-other-secret');

      await expectRejected(build().resetPassword(token, 'new-pw'), 'Invalid token signature.');
    });

    it('rejects a token whose signature has the wrong length', async () => {
      const token = `${base64url(JSON.stringify(validPayload()))}.abc`;

      await expectRejected(build().resetPassword(token, 'new-pw'), 'Invalid token signature.');
    });

    it('rejects a token whose payload was tampered with after signing', async () => {
      const [, validSignature] = makeToken(validPayload()).split('.');
      const forgedBody = base64url(JSON.stringify(validPayload({ sub: 'attacker' })));

      await expectRejected(build().resetPassword(`${forgedBody}.${validSignature}`, 'new-pw'), 'Invalid token signature.');
    });

    it('rejects a correctly signed token meant for another purpose (e.g. email verification)', async () => {
      const token = makeToken(validPayload({ purpose: 'email_verification' }));

      await expectRejected(build().resetPassword(token, 'new-pw'), 'Wrong token purpose.');
    });

    it.each([
      ['a numeric subject', { sub: 123 }],
      ['a missing subject', { sub: undefined }],
      ['a string expiry', { exp: String(NOW + 60_000) }],
      ['a missing expiry', { exp: undefined }],
    ])('rejects a correctly signed token with %s', async (_label, overrides) => {
      const token = makeToken(validPayload(overrides));

      await expectRejected(build().resetPassword(token, 'new-pw'), 'Invalid token payload.');
    });

    it('rejects an expired token', async () => {
      const token = makeToken(validPayload({ exp: NOW - 1 }));

      await expectRejected(build().resetPassword(token, 'new-pw'), 'Link expired');
    });

    it('rejects when the signing secret is missing', async () => {
      delete configValues.EMAIL_VERIFICATION_SECRET;

      await expectRejected(build().resetPassword(makeToken(validPayload()), 'new-pw'), 'EMAIL_VERIFICATION_SECRET');
    });
  });
});
