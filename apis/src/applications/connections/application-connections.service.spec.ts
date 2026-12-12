
import { Test } from '@nestjs/testing';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DRIZZLE } from '../../database/database.module';
import { externalProviders } from '../../database/schemas';
import { LogsService } from '../../logs/logs.service';
import { applicationConnections } from './application-connections.schema';
import { ApplicationConnectionsService } from './application-connections.service';
 
/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'innerJoin', 'where', 'values', 'returning'];

function query(settle: () => Promise<unknown>): any {
  const q: any = { then: (onOk: any, onErr: any) => settle().then(onOk, onErr) };
  for (const method of CHAIN_METHODS) q[method] = jest.fn(() => q);
  return q;
}
const resolving = (result: unknown) => query(() => Promise.resolve(result));
const rejecting = (error: unknown) => query(() => Promise.reject(error));

describe('ApplicationConnectionsService', () => {
  const dialect = new PgDialect();
  const render = (condition: any) => dialect.sqlToQuery(condition);

  const ID_APPLICATION = 'app-1';
  const ID_PROVIDER = 'provider-1';
  const ID_TENANT = 'tenant-1';
  const actor: any = { type: 'developer', id: 'dev-1', roles: [] };

  let db: any;
  let logs: { record: jest.Mock<(...args: any[]) => Promise<unknown>> };
  let service: ApplicationConnectionsService;

  beforeEach(() => {
    db = { select: jest.fn(), insert: jest.fn(), delete: jest.fn() };
    logs = { record: jest.fn(() => Promise.resolve()) };
    service = new ApplicationConnectionsService(db, logs as any);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

















