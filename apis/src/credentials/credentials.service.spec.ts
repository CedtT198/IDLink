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


    it('rejects an unknown email, still burns a hash to equalise timing, and logs the attempt', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      const attempt = service.validateDevCredentials('ghost@acme.test', PLAIN_PASSWORD);

      await expect(attempt).rejects.toThrow(UnauthorizedException);
      await expect(attempt).rejects.toThrow('Invalid credentials');
      expect(hashPassword).toHaveBeenCalledWith(PLAIN_PASSWORD);
      expect(verifyPassword).not.toHaveBeenCalled();
      expect(logs.record).toHaveBeenCalledWith({
        status: 'FAILURE',
        type: 'SECURITY',
        description: 'Developer login failed: invalid credentials',
        entityType: 'developers',
        metadata: { attemptedEmail: 'ghost@acme.test', reason: 'unknown_email' },
      });
    });

    it('rejects a wrong password with the same generic error and logs it against the developer', async () => {
      db.select.mockReturnValueOnce(resolving([row]));
      verifyPassword.mockResolvedValue(false);

      const attempt = service.validateDevCredentials('dev@acme.test', 'wrong-pw');

      await expect(attempt).rejects.toThrow(UnauthorizedException);
      await expect(attempt).rejects.toThrow('Invalid credentials');
      expect(logs.record).toHaveBeenCalledWith({
        status: 'FAILURE',
        type: 'SECURITY',
        description: 'Developer login failed: invalid credentials',
        entityType: 'developers',
        entityId: 'dev-1',
        actorType: 'developer',
        actorId: 'dev-1',
        metadata: { reason: 'wrong_password' },
      });
      expect(serialisedLogs()).not.toContain('wrong-pw');
    });
  });

  describe('setUserPassword', () => {
    it('stores the hash (never the plain password) with an upsert and logs a success', async () => {
      const insertQuery = resolving(undefined);
      db.insert.mockReturnValueOnce(insertQuery);

      await expect(service.setUserPassword('user-1', PLAIN_PASSWORD)).resolves.toBeUndefined();

      expect(hashPassword).toHaveBeenCalledWith(PLAIN_PASSWORD);
      expect(db.insert).toHaveBeenCalledWith(userCredentials);
      expect(insertQuery.values).toHaveBeenCalledWith({ idUser: 'user-1', passwordHash: HASHED_PASSWORD });
      const [conflict] = insertQuery.onConflictDoUpdate.mock.calls[0];
      expect(conflict.target).toBe(userCredentials.idUser);
      expect(conflict.set).toEqual({ passwordHash: HASHED_PASSWORD, updateDate: expect.any(Date) });
      expect(logs.record).toHaveBeenCalledWith({
        status: 'SUCCESS',
        type: 'SECURITY',
        description: 'User password set/updated',
        entityType: 'users',
        entityId: 'user-1',
        actorType: 'user',
        actorId: 'user-1',
      });
      expect(serialisedLogs()).not.toContain(PLAIN_PASSWORD);
      expect(serialisedLogs()).not.toContain(HASHED_PASSWORD);
    });

    it('logs a failure and rethrows when the upsert fails', async () => {
      const failure = new Error('connection lost');
      db.insert.mockReturnValueOnce(rejecting(failure));

      await expect(service.setUserPassword('user-1', PLAIN_PASSWORD)).rejects.toBe(failure);

      expect(logs.record).toHaveBeenCalledTimes(1);
      expect(logs.record).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'FAILURE',
          type: 'SECURITY',
          description: 'Failed to set user password for user-1',
          entityId: 'user-1',
          actorType: 'user',
          actorId: 'user-1',
          metadata: { error: 'connection lost' },
        }),
      );
      expect(serialisedLogs()).not.toContain(PLAIN_PASSWORD);
    });

    it('does not touch the database when hashing fails', async () => {
      const failure = new Error('out of memory');
      hashPassword.mockRejectedValue(failure);

      await expect(service.setUserPassword('user-1', PLAIN_PASSWORD)).rejects.toBe(failure);

      expect(db.insert).not.toHaveBeenCalled();
    });
  });

  describe('validateUserCredentials', () => {
    const row = { idUser: 'user-1', email: 'jane@acme.test', name: 'Jane', passwordHash: STORED_HASH };

    it.each([undefined, ''])('refuses to log in without a tenant (%p) and never queries the database', async (idTenant) => {
      const attempt = service.validateUserCredentials('jane@acme.test', PLAIN_PASSWORD, idTenant);

      await expect(attempt).rejects.toThrow(UnauthorizedException);
      await expect(attempt).rejects.toThrow('Invalid credentials');
      expect(db.select).not.toHaveBeenCalled();
      expect(verifyPassword).not.toHaveBeenCalled();
      expect(logs.record).toHaveBeenCalledWith({
        status: 'FAILURE',
        type: 'SECURITY',
        description: 'User login failed: missing tenant context',
        entityType: 'users',
        metadata: { attemptedEmail: 'jane@acme.test' },
      });
    });

    it('returns the user without the password hash when the password matches within the tenant', async () => {
      const selectQuery = resolving([row]);
      db.select.mockReturnValueOnce(selectQuery);

      const result = await service.validateUserCredentials('jane@acme.test', PLAIN_PASSWORD, 'tenant-1');

      expect(result).toEqual({ idUser: 'user-1', email: 'jane@acme.test', name: 'Jane' });
      expect(result).not.toHaveProperty('passwordHash');
      expect(verifyPassword).toHaveBeenCalledWith(STORED_HASH, PLAIN_PASSWORD); // (hash, plain) order
      expect(logs.record).not.toHaveBeenCalled();
    });

    it('scopes the lookup to the tenant through the application', async () => {
      const selectQuery = resolving([row]);
      db.select.mockReturnValueOnce(selectQuery);

      await service.validateUserCredentials('jane@acme.test', PLAIN_PASSWORD, 'tenant-1');

      expect(selectQuery.innerJoin).toHaveBeenCalledTimes(3); // credentials, users_application, applications
      const { sql, params } = render(selectQuery.where.mock.calls[0][0]);
      expect(sql).toContain(' and ');
      expect(params).toEqual(['jane@acme.test', 'tenant-1']);
    });

    it('rejects an email unknown in this tenant, still burns a hash, and logs the tenant', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      const attempt = service.validateUserCredentials('ghost@acme.test', PLAIN_PASSWORD, 'tenant-1');

      await expect(attempt).rejects.toThrow(UnauthorizedException);
      await expect(attempt).rejects.toThrow('Invalid credentials');
      expect(hashPassword).toHaveBeenCalledWith(PLAIN_PASSWORD);
      expect(verifyPassword).not.toHaveBeenCalled();
      expect(logs.record).toHaveBeenCalledWith({
        status: 'FAILURE',
        type: 'SECURITY',
        description: 'User login failed: invalid credentials',
        entityType: 'users',
        metadata: { attemptedEmail: 'ghost@acme.test', reason: 'unknown_email', idTenant: 'tenant-1' },
      });
    });

    it('rejects a wrong password with the same generic error and logs it against the user', async () => {
      db.select.mockReturnValueOnce(resolving([row]));
      verifyPassword.mockResolvedValue(false);

      const attempt = service.validateUserCredentials('jane@acme.test', 'wrong-pw', 'tenant-1');

      await expect(attempt).rejects.toThrow(UnauthorizedException);
      await expect(attempt).rejects.toThrow('Invalid credentials');
      expect(logs.record).toHaveBeenCalledWith({
        status: 'FAILURE',
        type: 'SECURITY',
        description: 'User login failed: invalid credentials',
        entityType: 'users',
        entityId: 'user-1',
        actorType: 'user',
        actorId: 'user-1',
        metadata: { reason: 'wrong_password', idTenant: 'tenant-1' },
      });
      expect(serialisedLogs()).not.toContain('wrong-pw');
    });
  });
});
