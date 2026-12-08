import { Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { MailService } from './mail.service';

describe('MailService', () => {
  const DEFAULT_FROM = '"IDLink" <no-reply@idlink.local>';

  let configValues: Record<string, string | undefined>;
  let sendMail: jest.Mock<(options: any) => Promise<void>>;
  let createTransport: jest.SpiedFunction<typeof nodemailer.createTransport>;
  let warn: jest.SpiedFunction<typeof Logger.prototype.warn>;

  const build = () => new MailService({ get: (key: string) => configValues[key] } as any);

  beforeEach(() => {
    configValues = {};
    sendMail = jest.fn<(options: any) => Promise<void>>().mockResolvedValue(undefined);
    createTransport = jest.spyOn(nodemailer, 'createTransport').mockReturnValue({ sendMail } as any);
    warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('without SMTP_HOST', () => {
    it('creates no transport and warns at startup', () => {
      build();

      expect(createTransport).not.toHaveBeenCalled();
      expect(warn).toHaveBeenCalledWith('SMTP_HOST is not set: emails cannot be sent.');
    });

    it('refuses to send instead of silently dropping the email', async () => {
      const service = build();

      await expect(service.send({ to: 'a@b.test', subject: 'Hi', html: '<p>Hi</p>' })).rejects.toThrow(
        'SMTP is not configured (missing SMTP_HOST).',
      );
      expect(sendMail).not.toHaveBeenCalled();
    });
  });

  describe('transport configuration', () => {
    it('uses port 587, no TLS and no auth by default', () => {
      configValues.SMTP_HOST = 'smtp.test';

      build();

      expect(createTransport).toHaveBeenCalledWith({ host: 'smtp.test', port: 587, secure: false, auth: undefined });
      expect(warn).not.toHaveBeenCalled();
    });

    it('applies the configured port, TLS flag and credentials', () => {
      Object.assign(configValues, {
        SMTP_HOST: 'smtp.test',
        SMTP_PORT: '465',
        SMTP_SECURE: 'true',
        SMTP_USER: 'mailer',
        SMTP_PASS: 'mailer-pass',
      });

      build();

      expect(createTransport).toHaveBeenCalledWith({
        host: 'smtp.test',
        port: 465,
        secure: true,
        auth: { user: 'mailer', pass: 'mailer-pass' },
      });
    });

    it.each(['false', 'TRUE', '1', 'yes'])('only enables TLS for the exact value "true" (got %p)', (value) => {
      Object.assign(configValues, { SMTP_HOST: 'smtp.test', SMTP_SECURE: value });

      build();

      expect(createTransport).toHaveBeenCalledWith(expect.objectContaining({ secure: false }));
    });
  });

  describe('send', () => {
    beforeEach(() => {
      configValues.SMTP_HOST = 'smtp.test';
    });

    it('sends the message from the default sender', async () => {
      await build().send({ to: 'a@b.test', subject: 'Hello', html: '<p>Hello</p>', text: 'Hello' });

      expect(sendMail).toHaveBeenCalledWith({
        from: DEFAULT_FROM,
        to: 'a@b.test',
        subject: 'Hello',
        html: '<p>Hello</p>',
        text: 'Hello',
      });
    });

    it('uses MAIL_FROM as sender when configured', async () => {
      configValues.MAIL_FROM = '"Acme" <hello@acme.test>';

      await build().send({ to: 'a@b.test', subject: 'Hello', html: '<p>Hello</p>' });

      expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({ from: '"Acme" <hello@acme.test>' }));
    });

    it('allows the plain-text part to be omitted', async () => {
      await build().send({ to: 'a@b.test', subject: 'Hello', html: '<p>Hello</p>' });

      expect(sendMail.mock.calls[0][0].text).toBeUndefined();
    });

    it('strips line breaks from the subject to prevent header injection', async () => {
      await build().send({ to: 'a@b.test', subject: '  Hi\r\nBcc: evil@x.test\n', html: '<p>Hi</p>' });

      expect(sendMail.mock.calls[0][0].subject).toBe('Hi Bcc: evil@x.test');
    });

    it('lets SMTP failures propagate to the caller', async () => {
      const failure = new Error('connection refused');
      sendMail.mockRejectedValue(failure);

      await expect(build().send({ to: 'a@b.test', subject: 'Hello', html: '<p>Hello</p>' })).rejects.toBe(failure);
    });
  });
});
