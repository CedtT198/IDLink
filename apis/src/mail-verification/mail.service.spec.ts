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

  