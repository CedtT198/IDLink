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

  describe('create', () => {
    const dto = { idApplication: ID_APPLICATION, duration: 300 };

    it('inserts the application and its OTP duration into otp_config', async () => {
      const write = resolving([row]);
      db.insert.mockReturnValueOnce(write);

      await service.create(dto);

      expect(db.insert).toHaveBeenCalledTimes(1);
      expect(db.insert).toHaveBeenCalledWith(otpConfig);
      expect(write.values).toHaveBeenCalledWith({ idApplication: ID_APPLICATION, duration: 300 });
    });

    it('returns the stored configuration', async () => {
      db.insert.mockReturnValueOnce(resolving([row]));

      await expect(service.create(dto)).resolves.toBe(row);
    });

    it('does not alter the object it was given', async () => {
      db.insert.mockReturnValueOnce(resolving([row]));
      const input = { ...dto };

      await service.create(input);

      expect(input).toEqual(dto);
    });

    // No try/catch and no LogsService here: the database error comes out as is (a DrizzleQueryError in
    // production, whose message carries the SQL and the bound values) and nothing is written to the logs.
    it('propagates database failures as is', async () => {
      const failure = new Error('connection lost');
      db.insert.mockReturnValueOnce(rejecting(failure));

      await expect(service.create(dto)).rejects.toBe(failure);
    });
  });

  describe('findByApplicationId', () => {
    it('returns the configuration of the application', async () => {
      db.select.mockReturnValueOnce(resolving([row]));

      await expect(service.findByApplicationId(ID_APPLICATION)).resolves.toBe(row);
    });

    it('returns undefined, and does not throw, when the application has no configuration', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      await expect(service.findByApplicationId(ID_APPLICATION)).resolves.toBeUndefined();
    });

    it("reads otp_config filtered on this application and nobody else's", async () => {
      const lookup = resolving([row]);
      db.select.mockReturnValueOnce(lookup);

      await service.findByApplicationId(ID_APPLICATION);

      expect(lookup.from).toHaveBeenCalledWith(otpConfig);
      const { sql, params } = render(lookup.where.mock.calls[0][0]);
      expect(sql).toBe('"otp_config"."id_application" = $1');
      expect(params).toEqual([ID_APPLICATION]);
    });

    it('returns the first row the database gives back', async () => {
      const older = { ...row, idOtpConfig: 'otp-0', duration: 60 };
      db.select.mockReturnValueOnce(resolving([older, row]));

      await expect(service.findByApplicationId(ID_APPLICATION)).resolves.toBe(older);
    });

    it('propagates database failures', async () => {
      const failure = new Error('connection lost');
      db.select.mockReturnValueOnce(rejecting(failure));

      await expect(service.findByApplicationId(ID_APPLICATION)).rejects.toBe(failure);
    });

    // otp_config has no unique constraint on id_application, `create` always inserts, and this read has
    // no ORDER BY: after a second POST (the only way to "change" the duration) which row comes back
    // is up to the database.
    it.todo('returns the most recent configuration when an application has several (or forbids duplicates)');
  });

  describe('dependency injection', () => {
    it('is wired with the DRIZZLE database through the Nest container', async () => {
      db.select.mockReturnValueOnce(resolving([row]));
      const moduleRef = await Test.createTestingModule({
        providers: [OTPConfigService, { provide: DRIZZLE, useValue: db }],
      }).compile();

      await expect(moduleRef.get(OTPConfigService).findByApplicationId(ID_APPLICATION)).resolves.toBe(row);
      expect(db.select).toHaveBeenCalledTimes(1);
    });
  });
});


