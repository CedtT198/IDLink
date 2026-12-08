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

  

