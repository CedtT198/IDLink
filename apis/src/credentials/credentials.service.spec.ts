import { UnauthorizedException } from '@nestjs/common';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import * as passwordUtil from '../utils/password.util';
import { CredentialsService } from './credentials.service';
import { developerCredentials } from './dev-credentials.schema';
import { userCredentials } from './user-credentials.schema';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'innerJoin', 'values', 'onConflictDoUpdate'];

function query(settle: () => Promise<unknown>): any {
  const q: any = { then: (onOk: any, onErr: any) => settle().then(onOk, onErr) };
  for (const method of CHAIN_METHODS) q[method] = jest.fn(() => q);
  return q;
}
const resolving = (result: unknown) => query(() => Promise.resolve(result));
const rejecting = (error: unknown) => query(() => Promise.reject(error));

describe('CredentialsService', () => {
  const PLAIN_PASSWORD = 's3cret-pw';
  const HASHED_PASSWORD = 'argon2-hash-of-new-password';
  const STORED_HASH = 'argon2-hash-in-database';
  const dialect = new PgDialect();
  const render = (condition: any) => dialect.sqlToQuery(condition);

  let db: any;
  let logs: any;
  let service: CredentialsService;
  let hashPassword: jest.SpiedFunction<typeof passwordUtil.hashPassword>;
  let verifyPassword: jest.SpiedFunction<typeof passwordUtil.verifyPassword>;

  /** Everything handed to the audit log, as one string. */
  const serialisedLogs = () => JSON.stringify(logs.record.mock.calls);

  beforeEach(() => {
    // argon2 with a 64 MB memory cost is far too slow (and not what is under test) here
    hashPassword = jest.spyOn(passwordUtil, 'hashPassword').mockResolvedValue(HASHED_PASSWORD);
    verifyPassword = jest.spyOn(passwordUtil, 'verifyPassword').mockResolvedValue(true);
    db = { select: jest.fn(), insert: jest.fn() };
    logs = { record: jest.fn(() => Promise.resolve()) };
    service = new CredentialsService(db, logs);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('setDevPassword', () => {
    it('stores the hash (never the plain password) with an upsert and logs a success', async () => {
      const insertQuery = resolving(undefined);
      db.insert.mockReturnValueOnce(insertQuery);

      await expect(service.setDevPassword('dev-1', PLAIN_PASSWORD)).resolves.toBeUndefined();

      expect(hashPassword).toHaveBeenCalledWith(PLAIN_PASSWORD);
      expect(db.insert).toHaveBeenCalledWith(developerCredentials);
      expect(insertQuery.values).toHaveBeenCalledWith({ idDeveloper: 'dev-1', passwordHash: HASHED_PASSWORD });
      const [conflict] = insertQuery.onConflictDoUpdate.mock.calls[0];
      expect(conflict.target).toBe(developerCredentials.idDeveloper);
      expect(conflict.set).toEqual({ passwordHash: HASHED_PASSWORD, updateDate: expect.any(Date) });
      expect(logs.record).toHaveBeenCalledWith({
        status: 'SUCCESS',
        type: 'SECURITY',
        description: 'Developer password set/updated',
        entityType: 'developers',
        entityId: 'dev-1',
        actorType: 'developer',
        actorId: 'dev-1',
      });
    });

    it('does not leak the password or its hash into the audit log', async () => {
      db.insert.mockReturnValueOnce(resolving(undefined));

      await service.setDevPassword('dev-1', PLAIN_PASSWORD);

      expect(serialisedLogs()).not.toContain(PLAIN_PASSWORD);
      expect(serialisedLogs()).not.toContain(HASHED_PASSWORD);
    });

    it('logs a failure and rethrows when the upsert fails', async () => {
      const failure = new Error('connection lost');
      db.insert.mockReturnValueOnce(rejecting(failure));

      await expect(service.setDevPassword('dev-1', PLAIN_PASSWORD)).rejects.toBe(failure);

      expect(logs.record).toHaveBeenCalledTimes(1);
      expect(logs.record).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'FAILURE',
          type: 'SECURITY',
          description: 'Failed to set developer password for dev-1',
          entityId: 'dev-1',
          actorId: 'dev-1',
          metadata: { error: 'connection lost' },
        }),
      );
      expect(serialisedLogs()).not.toContain(PLAIN_PASSWORD);
    });

    it('does not touch the database when hashing fails', async () => {
      const failure = new Error('out of memory');
      hashPassword.mockRejectedValue(failure);

      await expect(service.setDevPassword('dev-1', PLAIN_PASSWORD)).rejects.toBe(failure);

      expect(db.insert).not.toHaveBeenCalled();
    });
  });

  describe('validateDevCredentials', () => {
    const row = { idDeveloper: 'dev-1', email: 'dev@acme.test', name: 'Dev One', passwordHash: STORED_HASH };

    it('returns the developer without the password hash when the password matches', async () => {
      const selectQuery = resolving([row]);
      db.select.mockReturnValueOnce(selectQuery);

      const result = await service.validateDevCredentials('dev@acme.test', PLAIN_PASSWORD);

      expect(result).toEqual({ idDeveloper: 'dev-1', email: 'dev@acme.test', name: 'Dev One' });
      expect(result).not.toHaveProperty('passwordHash');
      expect(verifyPassword).toHaveBeenCalledWith(STORED_HASH, PLAIN_PASSWORD); // (hash, plain) order
      expect(render(selectQuery.where.mock.calls[0][0]).params).toEqual(['dev@acme.test']);
      expect(logs.record).not.toHaveBeenCalled();
    });

    