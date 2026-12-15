import { Test } from '@nestjs/testing';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DRIZZLE } from '../database/database.module';
import { sessions } from './sessions.schema';
import { SessionsService } from './sessions.service';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'limit', 'offset', 'values', 'returning'];

function query(settle: () => Promise<unknown>): any {
  const q: any = { then: (onOk: any, onErr: any) => settle().then(onOk, onErr) };
  for (const method of CHAIN_METHODS) q[method] = jest.fn(() => q);
  return q;
}
const resolving = (result: unknown) => query(() => Promise.resolve(result));
const rejecting = (error: unknown) => query(() => Promise.reject(error));

describe('SessionsService', () => {
  const dialect = new PgDialect();
  const render = (condition: any) => dialect.sqlToQuery(condition);

  const session = (n: number) => ({
    idSession: `session-${n}`,
    idUser: 'user-1',
    ipAddress: '203.0.113.7',
    userAgent: 'jest',
    creationDate: new Date(0),
    lastActivityAt: new Date(0),
    expiresAt: new Date(3_600_000),
  });

  let db: any;
  let service: SessionsService;

  beforeEach(() => {
    db = { select: jest.fn(), insert: jest.fn(), delete: jest.fn() };
    service = new SessionsService(db);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('create', () => {
    it('inserts the session into the sessions table as given', async () => {
      const write = resolving([session(1)]);
      db.insert.mockReturnValueOnce(write);

      await service.create(session(1));

      expect(db.insert).toHaveBeenCalledWith(sessions);
      expect(write.values).toHaveBeenCalledWith(session(1));
    });

    it('returns the stored session', async () => {
      const stored = session(1);
      db.insert.mockReturnValueOnce(resolving([stored]));

      await expect(service.create(session(1))).resolves.toBe(stored);
    });

    it('propagates database failures as is', async () => {
      const failure = new Error('connection lost');
      db.insert.mockReturnValueOnce(rejecting(failure));

      await expect(service.create(session(1))).rejects.toBe(failure);
    });
  });

  describe('findAll', () => {
    /** findAll fires two selects, in this order: the page of items, then the total count. */
    const givenPage = (items: unknown[], total: unknown = items.length) => {
      const itemsQuery = resolving(items);
      const totalQuery = resolving([{ total }]);
      db.select.mockReturnValueOnce(itemsQuery).mockReturnValueOnce(totalQuery);
      return { itemsQuery, totalQuery };
    };

    it('returns the items of the page together with the pagination meta', async () => {
      const items = [session(1), session(2)];
      givenPage(items, 25);

      await expect(service.findAll(2, 10)).resolves.toEqual({
        items,
        meta: { page: 2, limit: 10, total: 25, totalPages: 3 },
      });
    });

    it('defaults to the first page of 20', async () => {
      const { itemsQuery } = givenPage([]);

      const result = await service.findAll();

      expect(itemsQuery.limit).toHaveBeenCalledWith(20);
      expect(itemsQuery.offset).toHaveBeenCalledWith(0);
      expect(result.meta).toMatchObject({ page: 1, limit: 20 });
    });

    it('skips the previous pages: offset = (page - 1) * limit', async () => {
      const { itemsQuery } = givenPage([], 100);

      await service.findAll(4, 10);

      expect(itemsQuery.limit).toHaveBeenCalledWith(10);
      expect(itemsQuery.offset).toHaveBeenCalledWith(30);
    });

    it('never returns more than 100 rows per page, and says so in the meta', async () => {
      const { itemsQuery } = givenPage([], 1000);

      const result = await service.findAll(1, 500);

      expect(itemsQuery.limit).toHaveBeenCalledWith(100);
      expect(result.meta.limit).toBe(100);
    });

    it('computes the offset from the capped limit, not from the requested one', async () => {
      const { itemsQuery } = givenPage([], 1000);

      await service.findAll(3, 500);

      expect(itemsQuery.offset).toHaveBeenCalledWith(200);
    });

    it('reads the page from the sessions table, and counts every session for the total', async () => {
      const { itemsQuery, totalQuery } = givenPage([], 5);

      await service.findAll();

      expect(db.select).toHaveBeenCalledTimes(2);
      expect(db.select.mock.calls[0]).toEqual([]);
      expect(itemsQuery.from).toHaveBeenCalledWith(sessions);
      expect(render(db.select.mock.calls[1][0].total).sql).toBe('count(*)');
      expect(totalQuery.from).toHaveBeenCalledWith(sessions);
    });

    it('turns the count returned by the driver (a string for bigint) into a number', async () => {
      givenPage([], '42');

      const { meta } = await service.findAll(1, 20);

      expect(meta.total).toBe(42);
      expect(meta.totalPages).toBe(3);
    });

    it.each([
      [0, 20, 0],
      [1, 20, 1],
      [20, 20, 1],
      [21, 20, 2],
      [101, 100, 2],
    ])('rounds the page count up: %i sessions with a limit of %i make %i page(s)', async (total, limit, pages) => {
      givenPage([], total);

      const { meta } = await service.findAll(1, limit);

      expect(meta.totalPages).toBe(pages);
    });

    it('counts zero sessions when the count query returns no row', async () => {
      db.select.mockReturnValueOnce(resolving([])).mockReturnValueOnce(resolving([]));

      const { meta } = await service.findAll();

      expect(meta).toMatchObject({ total: 0, totalPages: 0 });
    });

    it('fails when the page query fails', async () => {
      const failure = new Error('connection lost');
      db.select.mockReturnValueOnce(rejecting(failure)).mockReturnValueOnce(resolving([{ total: 1 }]));

      await expect(service.findAll()).rejects.toBe(failure);
    });

    it('fails when the count query fails', async () => {
      const failure = new Error('count failed');
      db.select.mockReturnValueOnce(resolving([session(1)])).mockReturnValueOnce(rejecting(failure));

      await expect(service.findAll()).rejects.toBe(failure);
    });

    // The `search` parameter of the controller-facing signature is accepted but never used
    // (`ilike` is imported and not called): every search returns the unfiltered list.
    it.todo('filters the sessions (and the total) with the search term');

    // `limit` is only capped from above: 0 gives totalPages = Infinity (or NaN when empty), and a
    // negative limit or a page < 1 produces a negative OFFSET that PostgreSQL rejects.
    it.todo('rejects or clamps a page or a limit below 1');

    // The page query has no ORDER BY: with LIMIT/OFFSET, PostgreSQL does not guarantee a stable order,
    // so consecutive pages can repeat or skip sessions.
    it.todo('orders the pages deterministically');
  });

  describe('findAllById', () => {
    it('returns the sessions of the user', async () => {
      const rows = [session(1), session(2)];
      db.select.mockReturnValueOnce(resolving(rows));

      await expect(service.findAllById('user-1')).resolves.toBe(rows);
    });

    it('returns an empty list when the user has no session', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      await expect(service.findAllById('user-1')).resolves.toEqual([]);
    });

    it("reads the sessions table filtered on this user and nobody else's", async () => {
      const lookup = resolving([]);
      db.select.mockReturnValueOnce(lookup);

      await service.findAllById('user-1');

      expect(lookup.from).toHaveBeenCalledWith(sessions);
      const { sql, params } = render(lookup.where.mock.calls[0][0]);
      expect(sql).toBe('"sessions"."id_user" = $1');
      expect(params).toEqual(['user-1']);
    });

    it('propagates database failures', async () => {
      const failure = new Error('connection lost');
      db.select.mockReturnValueOnce(rejecting(failure));

      await expect(service.findAllById('user-1')).rejects.toBe(failure);
    });
  });

  describe('delete', () => {
    it('deletes from the sessions table', async () => {
      db.delete.mockReturnValueOnce(resolving(undefined));

      await service.delete('session-1');

      expect(db.delete).toHaveBeenCalledWith(sessions);
    });

    it('targets exactly one session by its id (never the whole table)', async () => {
      const removal = resolving(undefined);
      db.delete.mockReturnValueOnce(removal);

      await service.delete('session-1');

      const { sql, params } = render(removal.where.mock.calls[0][0]);
      expect(sql).toBe('"sessions"."id_session" = $1');
      expect(params).toEqual(['session-1']);
    });

    it('resolves with no value', async () => {
      db.delete.mockReturnValueOnce(resolving(undefined));

      await expect(service.delete('session-1')).resolves.toBeUndefined();
    });

    it('propagates database failures', async () => {
      const failure = new Error('connection lost');
      db.delete.mockReturnValueOnce(rejecting(failure));

      await expect(service.delete('session-1')).rejects.toBe(failure);
    });
  });

  describe('dependency injection', () => {
    it('is wired with the DRIZZLE database through the Nest container', async () => {
      db.select.mockReturnValueOnce(resolving([session(1)]));
      const moduleRef = await Test.createTestingModule({
        providers: [SessionsService, { provide: DRIZZLE, useValue: db }],
      }).compile();

      await expect(moduleRef.get(SessionsService).findAllById('user-1')).resolves.toEqual([session(1)]);
      expect(db.select).toHaveBeenCalledTimes(1);
    });
  });
});import { Test } from '@nestjs/testing';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DRIZZLE } from '../database/database.module';
import { sessions } from './sessions.schema';
import { SessionsService } from './sessions.service';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'limit', 'offset', 'values', 'returning'];

function query(settle: () => Promise<unknown>): any {
  const q: any = { then: (onOk: any, onErr: any) => settle().then(onOk, onErr) };
  for (const method of CHAIN_METHODS) q[method] = jest.fn(() => q);
  return q;
}
const resolving = (result: unknown) => query(() => Promise.resolve(result));
const rejecting = (error: unknown) => query(() => Promise.reject(error));

describe('SessionsService', () => {
  const dialect = new PgDialect();
  const render = (condition: any) => dialect.sqlToQuery(condition);

  const session = (n: number) => ({
    idSession: `session-${n}`,
    idUser: 'user-1',
    ipAddress: '203.0.113.7',
    userAgent: 'jest',
    creationDate: new Date(0),
    lastActivityAt: new Date(0),
    expiresAt: new Date(3_600_000),
  });

  let db: any;
  let service: SessionsService;

  beforeEach(() => {
    db = { select: jest.fn(), insert: jest.fn(), delete: jest.fn() };
    service = new SessionsService(db);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('create', () => {
    it('inserts the session into the sessions table as given', async () => {
      const write = resolving([session(1)]);
      db.insert.mockReturnValueOnce(write);

      await service.create(session(1));

      expect(db.insert).toHaveBeenCalledWith(sessions);
      expect(write.values).toHaveBeenCalledWith(session(1));
    });

    it('returns the stored session', async () => {
      const stored = session(1);
      db.insert.mockReturnValueOnce(resolving([stored]));

      await expect(service.create(session(1))).resolves.toBe(stored);
    });

    it('propagates database failures as is', async () => {
      const failure = new Error('connection lost');
      db.insert.mockReturnValueOnce(rejecting(failure));

      await expect(service.create(session(1))).rejects.toBe(failure);
    });
  });

  describe('findAll', () => {
    /** findAll fires two selects, in this order: the page of items, then the total count. */
    const givenPage = (items: unknown[], total: unknown = items.length) => {
      const itemsQuery = resolving(items);
      const totalQuery = resolving([{ total }]);
      db.select.mockReturnValueOnce(itemsQuery).mockReturnValueOnce(totalQuery);
      return { itemsQuery, totalQuery };
    };

    it('returns the items of the page together with the pagination meta', async () => {
      const items = [session(1), session(2)];
      givenPage(items, 25);

      await expect(service.findAll(2, 10)).resolves.toEqual({
        items,
        meta: { page: 2, limit: 10, total: 25, totalPages: 3 },
      });
    });

    it('defaults to the first page of 20', async () => {
      const { itemsQuery } = givenPage([]);

      const result = await service.findAll();

      expect(itemsQuery.limit).toHaveBeenCalledWith(20);
      expect(itemsQuery.offset).toHaveBeenCalledWith(0);
      expect(result.meta).toMatchObject({ page: 1, limit: 20 });
    });

    it('skips the previous pages: offset = (page - 1) * limit', async () => {
      const { itemsQuery } = givenPage([], 100);

      await service.findAll(4, 10);

      expect(itemsQuery.limit).toHaveBeenCalledWith(10);
      expect(itemsQuery.offset).toHaveBeenCalledWith(30);
    });

    it('never returns more than 100 rows per page, and says so in the meta', async () => {
      const { itemsQuery } = givenPage([], 1000);

      const result = await service.findAll(1, 500);

      expect(itemsQuery.limit).toHaveBeenCalledWith(100);
      expect(result.meta.limit).toBe(100);
    });

    it('computes the offset from the capped limit, not from the requested one', async () => {
      const { itemsQuery } = givenPage([], 1000);

      await service.findAll(3, 500);

      expect(itemsQuery.offset).toHaveBeenCalledWith(200);
    });

    it('reads the page from the sessions table, and counts every session for the total', async () => {
      const { itemsQuery, totalQuery } = givenPage([], 5);

      await service.findAll();

      expect(db.select).toHaveBeenCalledTimes(2);
      expect(db.select.mock.calls[0]).toEqual([]);
      expect(itemsQuery.from).toHaveBeenCalledWith(sessions);
      expect(render(db.select.mock.calls[1][0].total).sql).toBe('count(*)');
      expect(totalQuery.from).toHaveBeenCalledWith(sessions);
    });

    it('turns the count returned by the driver (a string for bigint) into a number', async () => {
      givenPage([], '42');

      const { meta } = await service.findAll(1, 20);

      expect(meta.total).toBe(42);
      expect(meta.totalPages).toBe(3);
    });

    it.each([
      [0, 20, 0],
      [1, 20, 1],
      [20, 20, 1],
      [21, 20, 2],
      [101, 100, 2],
    ])('rounds the page count up: %i sessions with a limit of %i make %i page(s)', async (total, limit, pages) => {
      givenPage([], total);

      const { meta } = await service.findAll(1, limit);

      expect(meta.totalPages).toBe(pages);
    });

    it('counts zero sessions when the count query returns no row', async () => {
      db.select.mockReturnValueOnce(resolving([])).mockReturnValueOnce(resolving([]));

      const { meta } = await service.findAll();

      expect(meta).toMatchObject({ total: 0, totalPages: 0 });
    });

    it('fails when the page query fails', async () => {
      const failure = new Error('connection lost');
      db.select.mockReturnValueOnce(rejecting(failure)).mockReturnValueOnce(resolving([{ total: 1 }]));

      await expect(service.findAll()).rejects.toBe(failure);
    });

    it('fails when the count query fails', async () => {
      const failure = new Error('count failed');
      db.select.mockReturnValueOnce(resolving([session(1)])).mockReturnValueOnce(rejecting(failure));

      await expect(service.findAll()).rejects.toBe(failure);
    });

    // The `search` parameter of the controller-facing signature is accepted but never used
    // (`ilike` is imported and not called): every search returns the unfiltered list.
    it.todo('filters the sessions (and the total) with the search term');

    // `limit` is only capped from above: 0 gives totalPages = Infinity (or NaN when empty), and a
    // negative limit or a page < 1 produces a negative OFFSET that PostgreSQL rejects.
    it.todo('rejects or clamps a page or a limit below 1');

    // The page query has no ORDER BY: with LIMIT/OFFSET, PostgreSQL does not guarantee a stable order,
    // so consecutive pages can repeat or skip sessions.
    it.todo('orders the pages deterministically');
  });

  describe('findAllById', () => {
    it('returns the sessions of the user', async () => {
      const rows = [session(1), session(2)];
      db.select.mockReturnValueOnce(resolving(rows));

      await expect(service.findAllById('user-1')).resolves.toBe(rows);
    });

    it('returns an empty list when the user has no session', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      await expect(service.findAllById('user-1')).resolves.toEqual([]);
    });

    it("reads the sessions table filtered on this user and nobody else's", async () => {
      const lookup = resolving([]);
      db.select.mockReturnValueOnce(lookup);

      await service.findAllById('user-1');

      expect(lookup.from).toHaveBeenCalledWith(sessions);
      const { sql, params } = render(lookup.where.mock.calls[0][0]);
      expect(sql).toBe('"sessions"."id_user" = $1');
      expect(params).toEqual(['user-1']);
    });

    it('propagates database failures', async () => {
      const failure = new Error('connection lost');
      db.select.mockReturnValueOnce(rejecting(failure));

      await expect(service.findAllById('user-1')).rejects.toBe(failure);
    });
  });

  describe('delete', () => {
    it('deletes from the sessions table', async () => {
      db.delete.mockReturnValueOnce(resolving(undefined));

      await service.delete('session-1');

      expect(db.delete).toHaveBeenCalledWith(sessions);
    });

    it('targets exactly one session by its id (never the whole table)', async () => {
      const removal = resolving(undefined);
      db.delete.mockReturnValueOnce(removal);

      await service.delete('session-1');

      const { sql, params } = render(removal.where.mock.calls[0][0]);
      expect(sql).toBe('"sessions"."id_session" = $1');
      expect(params).toEqual(['session-1']);
    });

    it('resolves with no value', async () => {
      db.delete.mockReturnValueOnce(resolving(undefined));

      await expect(service.delete('session-1')).resolves.toBeUndefined();
    });

    it('propagates database failures', async () => {
      const failure = new Error('connection lost');
      db.delete.mockReturnValueOnce(rejecting(failure));

      await expect(service.delete('session-1')).rejects.toBe(failure);
    });
  });

  describe('dependency injection', () => {
    it('is wired with the DRIZZLE database through the Nest container', async () => {
      db.select.mockReturnValueOnce(resolving([session(1)]));
      const moduleRef = await Test.createTestingModule({
        providers: [SessionsService, { provide: DRIZZLE, useValue: db }],
      }).compile();

      await expect(moduleRef.get(SessionsService).findAllById('user-1')).resolves.toEqual([session(1)]);
      expect(db.select).toHaveBeenCalledTimes(1);
    });
  });
});