import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { TenantsService } from './tenants.service';
 
/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'limit', 'offset', 'innerJoin', 'orderBy', 'set', 'values', 'returning'];
 

function query(settle: () => Promise<unknown>): any {
  const q: any = { then: (onOk: any, onErr: any) => settle().then(onOk, onErr) };
  for (const method of CHAIN_METHODS) q[method] = jest.fn(() => q);
  return q;
}
const resolving = (result: unknown) => query(() => Promise.resolve(result));
const rejecting = (error: unknown) => query(() => Promise.reject(error));

describe('TenantsService', () => {
  const developer: any = { type: 'developer', id: 'dev-1', roles: [] };
  const dialect = new PgDialect();
  const render = (condition: any) => dialect.sqlToQuery(condition);

  let db: any;
  let logs: any;
  let devTenants: any;
  let service: TenantsService;

  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined); // setCurrent() logs the row
    db = {
      select: jest.fn(),
      insert: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      transaction: jest.fn(),
    };
    logs = { record: jest.fn(() => Promise.resolve()) };
    devTenants = { findTenantIdsByDeveloper: jest.fn<(...args: any[]) => any>() };
    service = new TenantsService(db, logs, devTenants);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('findAllForActor', () => {
    it('rejects non-developer actors without touching the database', async () => {
      const user: any = { type: 'user', id: 'user-1', roles: [] };

      await expect(service.findAllForActor(user)).rejects.toThrow(ForbiddenException);

      expect(devTenants.findTenantIdsByDeveloper).not.toHaveBeenCalled();
      expect(db.select).not.toHaveBeenCalled();
    });

    it('returns an empty page without querying tenants when the developer has none', async () => {
      devTenants.findTenantIdsByDeveloper.mockResolvedValue([]);

      await expect(service.findAllForActor(developer, 2, 10)).resolves.toEqual({
        items: [],
        page: 2,
        limit: 10,
        total: 0,
      });

      expect(devTenants.findTenantIdsByDeveloper).toHaveBeenCalledWith('dev-1');
      expect(db.select).not.toHaveBeenCalled();
    });

    it('returns the requested page with a numeric total', async () => {
      const rows = [{ idTenant: 't1' }, { idTenant: 't2' }];
      const itemsQuery = resolving(rows);
      const countQuery = resolving([{ count: '42' }]); // Postgres count(*) comes back as a string
      devTenants.findTenantIdsByDeveloper.mockResolvedValue(['t1', 't2']);
      db.select.mockReturnValueOnce(itemsQuery).mockReturnValueOnce(countQuery);

      const result = await service.findAllForActor(developer, 3, 5);

      expect(result).toEqual({ items: rows, page: 3, limit: 5, total: 42 });
      expect(typeof result.total).toBe('number');
      expect(itemsQuery.limit).toHaveBeenCalledWith(5);
      expect(itemsQuery.offset).toHaveBeenCalledWith(10);
    });

    it('defaults to page 1 and a limit of 20', async () => {
      const itemsQuery = resolving([]);
      devTenants.findTenantIdsByDeveloper.mockResolvedValue(['t1']);
      db.select.mockReturnValueOnce(itemsQuery).mockReturnValueOnce(resolving([{ count: '0' }]));

      await expect(service.findAllForActor(developer)).resolves.toMatchObject({ page: 1, limit: 20, total: 0 });

      expect(itemsQuery.limit).toHaveBeenCalledWith(20);
      expect(itemsQuery.offset).toHaveBeenCalledWith(0);
    });


    it('restricts the query to the developer tenants and adds an ilike filter when searching', async () => {
      const itemsQuery = resolving([]);
      devTenants.findTenantIdsByDeveloper.mockResolvedValue(['t1', 't2']);
      db.select.mockReturnValueOnce(itemsQuery).mockReturnValueOnce(resolving([{ count: '0' }]));

      await service.findAllForActor(developer, 1, 20, 'acme');

      const { sql, params } = render(itemsQuery.where.mock.calls[0][0]);
      expect(sql).toContain('ilike');
      expect(params).toEqual(expect.arrayContaining(['t1', 't2', '%acme%']));
    });
  });

  describe('getCurrent', () => {
    it('returns the current tenant of the developer', async () => {
      const current = { idTenant: 't1', isCurrent: true };
      const q = resolving([current]);
      db.select.mockReturnValueOnce(q);

      await expect(service.getCurrent('dev-1')).resolves.toEqual(current);
      expect(q.innerJoin).toHaveBeenCalledTimes(1);
    });

    it('returns null when the developer has no current tenant', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      await expect(service.getCurrent('dev-1')).resolves.toBeNull();
    });
  });

  describe('setCurrent', () => {
    it('logs a failure and throws NotFoundException when the tenant is not linked to the developer', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      await expect(service.setCurrent('t-foreign', 'dev-1')).rejects.toThrow(NotFoundException);

      expect(db.transaction).not.toHaveBeenCalled();
      expect(logs.record).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'FAILURE',
          entityType: 'tenants',
          entityId: 't-foreign',
          actorType: 'developer',
          actorId: 'dev-1',
        }),
      );
    });

    it('unsets every developer tenant, flags the target one and logs a success', async () => {
      const updated = { idTenant: 't1', name: 'Acme', isCurrent: true };
      const tx: any = {
        select: jest.fn(() => resolving([])),
        update: jest
          .fn()
          .mockReturnValueOnce(resolving(undefined)) // reset isCurrent on all developer tenants
          .mockReturnValueOnce(resolving([updated])), // flag the new current tenant
      };
      db.select.mockReturnValueOnce(resolving([{ idTenant: 't1', idDeveloper: 'dev-1' }]));
      db.transaction.mockImplementation(async (callback: any) => callback(tx));

      await expect(service.setCurrent('t1', 'dev-1')).resolves.toEqual(updated);

      expect(tx.update).toHaveBeenCalledTimes(2);
      const [resetQuery, flagQuery] = tx.update.mock.results.map((r: any) => r.value);
      expect(resetQuery.set).toHaveBeenCalledWith({ isCurrent: false });
      expect(flagQuery.set).toHaveBeenCalledWith({ isCurrent: true, updateDate: expect.any(Date) });
      expect(logs.record).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'SUCCESS',
          description: 'Switched active tenant to "Acme"',
          entityId: 't1',
          idTenant: 't1',
          actorId: 'dev-1',
        }),
      );
    });

    it('logs the failure and rethrows when the transaction fails', async () => {
      db.select.mockReturnValueOnce(resolving([{ idTenant: 't1', idDeveloper: 'dev-1' }]));
      const failure = new Error('deadlock detected');
      db.transaction.mockRejectedValue(failure);

      await expect(service.setCurrent('t1', 'dev-1')).rejects.toBe(failure);

      expect(logs.record).toHaveBeenCalledTimes(1);
      expect(logs.record).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'FAILURE',
          entityId: 't1',
          actorId: 'dev-1',
          metadata: { error: 'deadlock detected' },
        }),
      );
    });
  });

  describe('create', () => {
    const dto: any = { name: 'acme', friendlyName: 'Acme', idDev: 'dev-1' };

    it('inserts the tenant and logs a success attributed to the developer', async () => {
      const created = { idTenant: 't1', name: 'acme' };
      const insertQuery = resolving([created]);
      db.insert.mockReturnValueOnce(insertQuery);

      await expect(service.create(dto)).resolves.toEqual(created);

      expect(insertQuery.values).toHaveBeenCalledWith(dto);
      expect(logs.record).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'SUCCESS',
          description: 'Created tenant "acme"',
          entityType: 'tenants',
          entityId: 't1',
          idTenant: 't1',
          actorType: 'developer',
          actorId: 'dev-1',
        }),
      );
    });

    it('logs the database error code and rethrows when the insert fails', async () => {
      const failure = { code: '23505', message: 'duplicate key value' };
      db.insert.mockReturnValueOnce(rejecting(failure));

      await expect(service.create(dto)).rejects.toBe(failure);

      expect(logs.record).toHaveBeenCalledTimes(1);
      expect(logs.record).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'FAILURE',
          description: 'Failed to create tenant "acme"',
          actorId: 'dev-1',
          metadata: { error: 'duplicate key value', code: '23505' },
        }),
      );
    });
  });

  describe('findAllEnvironment', () => {
    it('returns every environment', async () => {
      const environments = [{ idEnvironment: 'e1', name: 'dev' }, { idEnvironment: 'e2', name: 'prod' }];
      db.select.mockReturnValueOnce(resolving(environments));

      await expect(service.findAllEnvironment()).resolves.toEqual(environments);
    });
  });

  describe('findAll', () => {
    it('returns the page with pagination metadata', async () => {
      const rows = [{ idTenant: 't1' }];
      const itemsQuery = resolving(rows);
      db.select.mockReturnValueOnce(itemsQuery).mockReturnValueOnce(resolving([{ total: '45' }]));

      await expect(service.findAll()).resolves.toEqual({
        items: rows,
        meta: { page: 1, limit: 20, total: 45, totalPages: 3 },
      });

      expect(itemsQuery.limit).toHaveBeenCalledWith(20);
      expect(itemsQuery.offset).toHaveBeenCalledWith(0);
    });

    it('caps the page size at 100', async () => {
      const itemsQuery = resolving([]);
      db.select.mockReturnValueOnce(itemsQuery).mockReturnValueOnce(resolving([{ total: 250 }]));

      const result = await service.findAll(2, 500);

      expect(itemsQuery.limit).toHaveBeenCalledWith(100);
      expect(itemsQuery.offset).toHaveBeenCalledWith(100);
      expect(result.meta).toEqual({ page: 2, limit: 100, total: 250, totalPages: 3 });
    });

    it('reports a total of 0 when the count query returns nothing', async () => {
      db.select.mockReturnValueOnce(resolving([])).mockReturnValueOnce(resolving([]));

      const result = await service.findAll();

      expect(result.items).toEqual([]);
      expect(result.meta).toEqual({ page: 1, limit: 20, total: 0, totalPages: 0 });
    });
  });

  describe('findAdminTenant', () => {
    it('returns the admin tenant', async () => {
      const admin = { idTenant: 't-admin', name: 'admin-tenant' };
      db.select.mockReturnValueOnce(resolving([admin]));

      await expect(service.findAdminTenant()).resolves.toEqual(admin);
    });

    it('returns undefined when the admin tenant does not exist yet', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      await expect(service.findAdminTenant()).resolves.toBeUndefined();
    });
  });


  describe('findAllDevTenants', () => {
    it('returns the developer tenants ordered by creation date', async () => {
      const rows = [{ idTenant: 't1', environment: { name: 'dev' } }];
      const q = resolving(rows);
      db.select.mockReturnValueOnce(q);

      await expect(service.findAllDevTenants('dev-1')).resolves.toEqual(rows);

      expect(q.innerJoin).toHaveBeenCalledTimes(2);
      expect(q.orderBy).toHaveBeenCalledTimes(1);
    });

    it('does not add a search filter when no search term is given', async () => {
      const q = resolving([]);
      db.select.mockReturnValueOnce(q);

      await service.findAllDevTenants('dev-1');

      const { sql, params } = render(q.where.mock.calls[0][0]);
      expect(sql).not.toContain('ilike');
      expect(params).toEqual(['dev-1']);
    });

    it('ignores a search term made only of whitespace', async () => {
      const q = resolving([]);
      db.select.mockReturnValueOnce(q);

      await service.findAllDevTenants('dev-1', '   ');

      expect(render(q.where.mock.calls[0][0]).sql).not.toContain('ilike');
    });

    it('trims the search term and matches name or friendly name', async () => {
      const q = resolving([]);
      db.select.mockReturnValueOnce(q);

      await service.findAllDevTenants('dev-1', '  acme  ');

      const { sql, params } = render(q.where.mock.calls[0][0]);
      expect(sql.match(/ilike/g)).toHaveLength(2);
      expect(sql).toContain(' or ');
      expect(params).toEqual(['dev-1', '%acme%', '%acme%']);
    });

    it('escapes LIKE wildcards and backslashes in the search term', async () => {
      const q = resolving([]);
      db.select.mockReturnValueOnce(q);

      await service.findAllDevTenants('dev-1', String.raw`100%_a\b`);

      const { params } = render(q.where.mock.calls[0][0]);
      expect(params).toEqual(['dev-1', String.raw`%100\%\_a\\b%`, String.raw`%100\%\_a\\b%`]);
    });
  });

  describe('findById', () => {
    it('returns the tenant', async () => {
      const tenant = { idTenant: 't1' };
      db.select.mockReturnValueOnce(resolving([tenant]));

      await expect(service.findById('t1')).resolves.toEqual(tenant);
    });

    it('returns null when the tenant does not exist', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      await expect(service.findById('missing')).resolves.toBeNull();
    });
  });

  describe('update', () => {
    it('updates the tenant, stamps updateDate and logs the changes', async () => {
      const dto: any = { friendlyName: 'New name' };
      const updated = { idTenant: 't1', name: 'acme', friendlyName: 'New name' };
      const updateQuery = resolving([updated]);
      db.select.mockReturnValueOnce(resolving([{ idTenant: 't1' }])); // findById
      db.update.mockReturnValueOnce(updateQuery);

      await expect(service.update('t1', dto, developer)).resolves.toEqual(updated);

      expect(updateQuery.set).toHaveBeenCalledWith({ friendlyName: 'New name', updateDate: expect.any(Date) });
      expect(logs.record).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'SUCCESS',
          description: 'Updated tenant "acme"',
          entityId: 't1',
          idTenant: 't1',
          actorType: 'developer',
          actorId: 'dev-1',
          metadata: { changes: dto },
        }),
      );
    });

    it('logs the failure with the actor and rethrows when the update fails', async () => {
      const failure = new Error('connection lost');
      db.select.mockReturnValueOnce(resolving([{ idTenant: 't1' }]));
      db.update.mockReturnValueOnce(rejecting(failure));

      await expect(service.update('t1', { friendlyName: 'x' } as any, developer)).rejects.toBe(failure);

      expect(logs.record).toHaveBeenCalledTimes(1);
      expect(logs.record).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'FAILURE',
          description: 'Failed to update tenant t1',
          actorType: 'developer',
          actorId: 'dev-1',
          metadata: { error: 'connection lost' },
        }),
      );
    });

    // findById() returns null and update() never checks it: today a missing tenant ends in a TypeError.
    it.todo('throws NotFoundException when the tenant does not exist');
  });


  describe('delete', () => {
    it('deletes the tenant and logs its name', async () => {
      const deleteQuery = resolving(undefined);
      db.select.mockReturnValueOnce(resolving([{ idTenant: 't1', name: 'Acme' }]));
      db.delete.mockReturnValueOnce(deleteQuery);

      await expect(service.delete('t1', developer)).resolves.toBeUndefined();

      expect(db.delete).toHaveBeenCalledTimes(1);
      expect(deleteQuery.where).toHaveBeenCalledTimes(1);
      expect(logs.record).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'SUCCESS',
          description: 'Deleted tenant "Acme"',
          entityId: 't1',
          actorType: 'developer',
          actorId: 'dev-1',
        }),
      );
    });

    it('falls back to the id in the audit log when the tenant is not found', async () => {
      db.select.mockReturnValueOnce(resolving([]));
      db.delete.mockReturnValueOnce(resolving(undefined));

      await service.delete('t-404', developer);

      expect(logs.record).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'SUCCESS', description: 'Deleted tenant "t-404"' }),
      );
    });

    it('logs the failure and rethrows without logging a success when the delete fails', async () => {
      const failure = new Error('foreign key violation');
      db.select.mockReturnValueOnce(resolving([{ idTenant: 't1', name: 'Acme' }]));
      db.delete.mockReturnValueOnce(rejecting(failure));

      await expect(service.delete('t1', developer)).rejects.toBe(failure);

      expect(logs.record).toHaveBeenCalledTimes(1);
      expect(logs.record).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'FAILURE',
          description: 'Failed to delete tenant t1',
          metadata: { error: 'foreign key violation' },
        }),
      );
    });
  });
});
