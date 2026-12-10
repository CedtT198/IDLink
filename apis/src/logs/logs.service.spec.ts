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


  describe('findAll', () => {
    /** Runs findAll and returns the two queries it issued (rows first, then count). */
    const run = async (filter: any, rows: unknown[] = [], count: unknown = [{ count: '0' }]) => {
      const itemsQuery = resolving(rows);
      const countQuery = resolving(count);
      db.select.mockReturnValueOnce(itemsQuery).mockReturnValueOnce(countQuery);
      const result = await service.findAll(filter);
      return { result, itemsQuery, countQuery };
    };

    it('applies no condition when there is no filter', async () => {
      const { itemsQuery, countQuery } = await run(filters());

      expect(itemsQuery.where).toHaveBeenCalledWith(undefined);
      expect(countQuery.where).toHaveBeenCalledWith(undefined);
    });

    it('returns the rows with pagination metadata, newest first', async () => {
      const rows = [{ idLog: 'log-2' }, { idLog: 'log-1' }];

      const { result, itemsQuery } = await run(filters({ page: 3, limit: 20 }), rows, [{ count: '45' }]);

      expect(result).toEqual({ items: rows, meta: { page: 3, limit: 20, total: 45, totalPages: 3 } });
      expect(itemsQuery.limit).toHaveBeenCalledWith(20);
      expect(itemsQuery.offset).toHaveBeenCalledWith(40);
      expect(render(itemsQuery.orderBy.mock.calls[0][0]).sql).toContain('desc');
    });

    it('reports a total of 0 and no page when the count query returns nothing', async () => {
      const { result } = await run(filters(), [], []);

      expect(result.meta).toEqual({ page: 1, limit: 10, total: 0, totalPages: 0 });
    });

    it('rounds the page count up', async () => {
      const { result } = await run(filters({ limit: 10 }), [], [{ count: '11' }]);

      expect(result.meta.totalPages).toBe(2);
    });

    it.each([
      ['status', { status: 'FAILURE' }, ['FAILURE']],
      ['type', { type: 'SECURITY' }, ['SECURITY']],
      ['entityType', { entityType: 'tenants' }, ['tenants']],
      ['idApplication', { idApplication: 'app-1' }, ['app-1']],
      ['idUser', { idUser: 'user-1' }, ['user-1']],
      ['idTenant', { idTenant: 'tenant-1' }, ['tenant-1']],
      ['idDeveloper', { idDeveloper: 'dev-1' }, ['dev-1']],
      ['actorType', { actorType: 'developer' }, ['developer']],
      ['actorId', { actorId: 'actor-1' }, ['actor-1']],
    ])('filters on %s with a bound parameter', async (_name, filter, expectedParams) => {
      const { itemsQuery } = await run(filters(filter));

      const { sql, params } = render(itemsQuery.where.mock.calls[0][0]);
      expect(sql).toContain('=');
      expect(params).toEqual(expectedParams);
    });


    it('searches the description with a case-insensitive contains', async () => {
      const { itemsQuery } = await run(filters({ search: 'login' }));

      const { sql, params } = render(itemsQuery.where.mock.calls[0][0]);
      expect(sql).toContain('ilike');
      expect(params).toEqual(['%login%']);
    });

    it('filters on an inclusive date range', async () => {
      const startDate = '2026-01-01T00:00:00.000Z';
      const endDate = '2026-12-31T23:59:59.999Z';

      const { itemsQuery } = await run(filters({ startDate, endDate }));

      const { sql, params } = render(itemsQuery.where.mock.calls[0][0]);
      expect(sql).toContain('>=');
      expect(sql).toContain('<=');
      expect(params).toEqual([startDate, endDate]);
    });

    it('combines every filter with AND, in a stable order', async () => {
      const { itemsQuery } = await run(
        filters({
          search: 'x',
          status: 'SUCCESS',
          type: 'AUTH',
          entityType: 'users',
          idApplication: 'app-1',
          idUser: 'user-1',
          idTenant: 'tenant-1',
          idDeveloper: 'dev-1',
          startDate: '2026-01-01T00:00:00.000Z',
          endDate: '2026-12-31T23:59:59.999Z',
          actorType: 'user',
          actorId: 'actor-1',
        }),
      );


      const { sql, params } = render(itemsQuery.where.mock.calls[0][0]);
      expect(sql.match(/ and /g)).toHaveLength(11);
      expect(params).toEqual([
        '%x%',
        'SUCCESS',
        'AUTH',
        'users',
        'app-1',
        'user-1',
        'tenant-1',
        'dev-1',
        '2026-01-01T00:00:00.000Z',
        '2026-12-31T23:59:59.999Z',
        'user',
        'actor-1',
      ]);
    });

    it('applies the same conditions to the rows and to the total, so the count matches the filtered list', async () => {
      const { itemsQuery, countQuery } = await run(filters({ idTenant: 'tenant-1', status: 'FAILURE' }));

      expect(render(countQuery.where.mock.calls[0][0])).toEqual(render(itemsQuery.where.mock.calls[0][0]));
    });
  });


  describe('findOneForActor', () => {
    const developer: any = { type: 'developer', id: 'dev-1', roles: [] };
    const endUser: any = { type: 'user', id: 'user-1', roles: [] };
    const someoneElsesLog = { idLog: 'log-1', actorType: 'developer', actorId: 'dev-2', idTenant: 'tenant-1' };

    const givenLog = (row?: unknown) => {
      const selectQuery = resolving(row ? [row] : []);
      db.select.mockReturnValueOnce(selectQuery);
      return selectQuery;
    };

    it('looks the log up by id', async () => {
      const selectQuery = givenLog({ ...someoneElsesLog, actorId: 'dev-1' });

      await service.findOneForActor('log-1', developer);

      expect(render(selectQuery.where.mock.calls[0][0]).params).toEqual(['log-1']);
    });

    it('throws NotFoundException when the log does not exist', async () => {
      givenLog(undefined);

      await expect(service.findOneForActor('missing', developer)).rejects.toThrow(new NotFoundException('Log not found.'));

      expect(devTenantService.findTenantIdsByDeveloper).not.toHaveBeenCalled();
    });

    it('returns a log written by the actor himself, without any tenant lookup', async () => {
      const own = { idLog: 'log-1', actorType: 'developer', actorId: 'dev-1', idTenant: 'tenant-9' };
      givenLog(own);

      await expect(service.findOneForActor('log-1', developer)).resolves.toBe(own);

      expect(devTenantService.findTenantIdsByDeveloper).not.toHaveBeenCalled();
    });


    it("returns another actor's log to a developer who is linked to the log's tenant", async () => {
      givenLog(someoneElsesLog);
      devTenantService.findTenantIdsByDeveloper.mockResolvedValue(['tenant-0', 'tenant-1']);

      await expect(service.findOneForActor('log-1', developer)).resolves.toBe(someoneElsesLog);

      expect(devTenantService.findTenantIdsByDeveloper).toHaveBeenCalledWith('dev-1');
    });

    it("hides a log from a developer who is not linked to the log's tenant, exactly like a missing log", async () => {
      givenLog(someoneElsesLog);
      devTenantService.findTenantIdsByDeveloper.mockResolvedValue(['tenant-0']);

      await expect(service.findOneForActor('log-1', developer)).rejects.toThrow(new NotFoundException('Log not found.'));
    });

    it('hides a log that has no tenant from other developers, without a tenant lookup', async () => {
      givenLog({ ...someoneElsesLog, idTenant: null });

      await expect(service.findOneForActor('log-1', developer)).rejects.toThrow(NotFoundException);

      expect(devTenantService.findTenantIdsByDeveloper).not.toHaveBeenCalled();
    });


    it("hides another actor's log from an end user, even when it belongs to a tenant, without a tenant lookup", async () => {
      givenLog(someoneElsesLog);

      await expect(service.findOneForActor('log-1', endUser)).rejects.toThrow(NotFoundException);

      expect(devTenantService.findTenantIdsByDeveloper).not.toHaveBeenCalled();
    });

    it('does not treat a developer log as an end-user log that happens to share the same id', async () => {
      givenLog({ idLog: 'log-1', actorType: 'developer', actorId: 'shared-id', idTenant: null });

      await expect(service.findOneForActor('log-1', { type: 'user', id: 'shared-id', roles: [] } as any)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // Built through the real Nest container: the circular dependency on DevelopersTenantService is
  // declared with forwardRef(), so this checks it is injected into the right constructor parameter.
  describe('dependency injection', () => {
    it('injects the database and the developer-tenant service', async () => {
      const moduleRef = await Test.createTestingModule({
        providers: [
          LogsService,
          { provide: DRIZZLE, useValue: db },
          { provide: DevelopersTenantService, useValue: devTenantService },
        ],
      }).compile();
      const injected = moduleRef.get(LogsService);
      db.select.mockReturnValueOnce(resolving([{ idLog: 'log-1', actorType: 'developer', actorId: 'dev-2', idTenant: 'tenant-1' }]));
      devTenantService.findTenantIdsByDeveloper.mockResolvedValue(['tenant-1']);

      await expect(injected.findOneForActor('log-1', { type: 'developer', id: 'dev-1', roles: [] } as any)).resolves.toMatchObject({
        idLog: 'log-1',
      });

      expect(devTenantService.findTenantIdsByDeveloper).toHaveBeenCalledWith('dev-1');
    });
  });
});