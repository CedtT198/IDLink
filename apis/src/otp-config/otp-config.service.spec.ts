import { Test } from '@nestjs/testing';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DRIZZLE } from '../database/database.module';
import { otpConfig } from './otp-config.schema';
import { OTPConfigService } from './otp-config.service';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'values', 'returning'];

function query(settle: () => Promise<unknown>): any {
  const q: any = { then: (onOk: any, onErr: any) => settle().then(onOk, onErr) };
  for (const method of CHAIN_METHODS) q[method] = jest.fn(() => q);
  return q;
}
const resolving = (result: unknown) => query(() => Promise.resolve(result));
const rejecting = (error: unknown) => query(() => Promise.reject(error));


describe('OTPConfigService', () => {
  const dialect = new PgDialect();
  const render = (condition: any) => dialect.sqlToQuery(condition);

  const ID_APPLICATION = 'app-1';
  const row = { idOtpConfig: 'otp-1', idApplication: ID_APPLICATION, duration: 300, updateDate: new Date(0) };

  let db: any;
  let service: OTPConfigService;

  beforeEach(() => {
    db = { select: jest.fn(), insert: jest.fn() };
    service = new OTPConfigService(db);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });






