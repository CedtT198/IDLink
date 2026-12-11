import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { SubscriptionService } from './subscription.service';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'orderBy', 'innerJoin', 'limit'];


function query(settle: () => Promise<unknown>): any {
  const q: any = { then: (onOk: any, onErr: any) => settle().then(onOk, onErr) };
  for (const method of CHAIN_METHODS) q[method] = jest.fn(() => q);
  return q;
}
const resolving = (result: unknown) => query(() => Promise.resolve(result));
const rejecting = (error: unknown) => query(() => Promise.reject(error));


describe('SubscriptionService', () => {
  const dialect = new PgDialect();
  const render = (condition: any) => dialect.sqlToQuery(condition);

  let db: any;
  let service: SubscriptionService;

  beforeEach(() => {
    db = { select: jest.fn() };
    service = new SubscriptionService(db);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  