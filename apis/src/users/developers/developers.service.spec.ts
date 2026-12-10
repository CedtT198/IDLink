import { ConflictException, InternalServerErrorException } from '@nestjs/common';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { developers } from './developers.schema';
import { DevelopersService } from './developers.service';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'values', 'returning', 'set'];


function query(settle: () => Promise<unknown>): any {
  const q: any = { then: (onOk: any, onErr: any) => settle().then(onOk, onErr) };
  for (const method of CHAIN_METHODS) q[method] = jest.fn(() => q);
  return q;
}
const resolving = (result: unknown) => query(() => Promise.resolve(result));
const rejecting = (error: unknown) => query(() => Promise.reject(error));

describe('DevelopersService', () => {
  const dialect = new PgDialect();
  const render = (condition: any) => dialect.sqlToQuery(condition);

  const dev = { idDeveloper: 'dev-1', email: 'dev@acme.test', name: 'Doe', firstName: 'Jane' };
  const actor: any = { type: 'developer', id: 'dev-1', roles: [] };

  let db: any;
  let logs: any;
  let service: DevelopersService;

  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    db = { select: jest.fn(), insert: jest.fn(), update: jest.fn() };
    logs = { record: jest.fn(() => Promise.resolve()) };
    service = new DevelopersService(db, logs);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('findByEmail', () => {
    it('returns the developer with that exact email', async () => {
      const selectQuery = resolving([dev]);
      db.select.mockReturnValueOnce(selectQuery);

      await expect(service.findByEmail('dev@acme.test')).resolves.toBe(dev);

      expect(render(selectQuery.where.mock.calls[0][0]).params).toEqual(['dev@acme.test']);
    });

    it('returns null (not undefined, not an error) when nobody has that email', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      await expect(service.findByEmail('ghost@acme.test')).resolves.toBeNull();
    });
  });

  describe('findById', () => {
    it('returns the developer with that id', async () => {
      const selectQuery = resolving([dev]);
      db.select.mockReturnValueOnce(selectQuery);

      await expect(service.findById('dev-1')).resolves.toBe(dev);

      expect(render(selectQuery.where.mock.calls[0][0]).params).toEqual(['dev-1']);
    });

    // The NotFoundException that used to be thrown here is commented out in the service:
    // callers are expected to handle the null themselves.
    it('returns null when the developer does not exist', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      await expect(service.findById('missing')).resolves.toBeNull();
    });
  });

  