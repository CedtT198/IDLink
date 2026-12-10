import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DRIZZLE } from '../database/database.module';
import { DevelopersTenantService } from '../tenant-developers/developers-tenant.service';
import { logs } from './logs.schema';
import { LogsService } from './logs.service';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'orderBy', 'limit', 'offset', 'values', 'returning'];


function query(settle: () => Promise<unknown>): any {
  const q: any = { then: (onOk: any, onErr: any) => settle().then(onOk, onErr) };
  for (const method of CHAIN_METHODS) q[method] = jest.fn(() => q);
  return q;
}
const resolving = (result: unknown) => query(() => Promise.resolve(result));
const rejecting = (error: unknown) => query(() => Promise.reject(error));

describe('LogsService', () => {
  const dialect = new PgDialect();
  const render = (condition: any) => dialect.sqlToQuery(condition);
  const filters = (overrides: Record<string, unknown> = {}): any => ({ page: 1, limit: 10, ...overrides });

  let db: any;
  let devTenantService: any;
  let service: LogsService;

  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined); // record() prints every description
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    db = { select: jest.fn(), insert: jest.fn() };
    devTenantService = { findTenantIdsByDeveloper: jest.fn<(id: string) => Promise<string[]>>() };
    service = new LogsService(db, devTenantService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('record', () => {
    const entry: any = {
      status: 'SUCCESS',
      type: 'API_OPERATION',
      description: 'Created tenant "acme"',
      entityType: 'tenants',
      entityId: 't1',
    };

    it('inserts the entry and returns the created row', async () => {
      const created = { idLog: 'log-1', ...entry };
      const insertQuery = resolving([created]);
      db.insert.mockReturnValueOnce(insertQuery);

      await expect(service.record(entry)).resolves.toBe(created);

      expect(db.insert).toHaveBeenCalledWith(logs);
      expect(insertQuery.values).toHaveBeenCalledWith(entry);
    });

    it('never throws when the insert fails: audit logging must not break the operation being logged', async () => {
      const failure = new Error('connection lost');
      db.insert.mockReturnValueOnce(rejecting(failure));

      await expect(service.record(entry)).resolves.toBeNull();

      expect(console.error).toHaveBeenCalledWith('Failed to write log: ', failure);
    });


    it('also swallows an error thrown synchronously while building the query', async () => {
      db.insert.mockImplementation(() => {
        throw new Error('driver not ready');
      });

      await expect(service.record(entry)).resolves.toBeNull();
    });
  });

  