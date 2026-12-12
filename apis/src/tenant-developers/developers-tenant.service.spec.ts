import { Test } from '@nestjs/testing';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DRIZZLE } from '../database/database.module';
import { logs as logsTable } from '../logs/logs.schema';
import { LogsService } from '../logs/logs.service';
import { developersTenant } from './developers-tenant.schema';
import { DevelopersTenantService } from './developers-tenant.service';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'limit', 'values', 'returning'];


function query(settle: () => Promise<unknown>): any {
  const q: any = { then: (onOk: any, onErr: any) => settle().then(onOk, onErr) };
  for (const method of CHAIN_METHODS) q[method] = jest.fn(() => q);
  return q;
}
const resolving = (result: unknown) => query(() => Promise.resolve(result));
const rejecting = (error: unknown) => query(() => Promise.reject(error));

describe('DevelopersTenantService', () => {
  const dialect = new PgDialect();
  const render = (condition: any) => dialect.sqlToQuery(condition);

  const ID_DEVELOPER = 'dev-1';
  const ID_TENANT = 'tenant-1';

  let db: any;
  let logs: { record: jest.Mock<(...args: any[]) => Promise<unknown>> };
  let service: DevelopersTenantService;

  beforeEach(() => {
    db = { select: jest.fn(), insert: jest.fn() };
    logs = { record: jest.fn(() => Promise.resolve()) };
    service = new DevelopersTenantService(db, logs as any);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });


  describe('hasAccess', () => {
    it('grants access when the developer is linked to the tenant', async () => {
      db.select.mockReturnValueOnce(resolving([{ idTenant: ID_TENANT }]));

      await expect(service.hasAccess(ID_DEVELOPER, ID_TENANT)).resolves.toBe(true);
    });

    it('denies access when there is no link between the developer and the tenant', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      await expect(service.hasAccess(ID_DEVELOPER, ID_TENANT)).resolves.toBe(false);
    });

    it('only reads the tenant column of developers_tenant and stops at the first match', async () => {
      const lookup = resolving([{ idTenant: ID_TENANT }]);
      db.select.mockReturnValueOnce(lookup);

      await service.hasAccess(ID_DEVELOPER, ID_TENANT);

      expect(db.select).toHaveBeenCalledWith({ idTenant: developersTenant.idTenant });
      expect(lookup.from).toHaveBeenCalledWith(developersTenant);
      expect(lookup.limit).toHaveBeenCalledWith(1);
    });


    it('requires BOTH the developer and the tenant to match (a link to another tenant is not access)', async () => {
      const lookup = resolving([]);
      db.select.mockReturnValueOnce(lookup);

      await service.hasAccess(ID_DEVELOPER, ID_TENANT);

      const { sql, params } = render(lookup.where.mock.calls[0][0]);
      expect(sql).toMatch(/"id_developer" = \$1/);
      expect(sql).toMatch(/"id_tenant" = \$2/);
      expect(sql).toMatch(/ and /);
      expect(params).toEqual([ID_DEVELOPER, ID_TENANT]);
    });

    it('never grants access when the lookup fails (fails closed)', async () => {
      const failure = new Error('connection lost');
      db.select.mockReturnValueOnce(rejecting(failure));

      await expect(service.hasAccess(ID_DEVELOPER, ID_TENANT)).rejects.toBe(failure);
    });
  });

  describe('findTenantIdsByDeveloper', () => {
    it('returns the ids of the tenants of the developer, in row order', async () => {
      db.select.mockReturnValueOnce(
        resolving([{ idTenant: 'tenant-b' }, { idTenant: 'tenant-a' }, { idTenant: 'tenant-c' }]),
      );

      await expect(service.findTenantIdsByDeveloper(ID_DEVELOPER)).resolves.toEqual(['tenant-b', 'tenant-a', 'tenant-c']);
    });

    it('returns an empty list when the developer has no tenant', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      await expect(service.findTenantIdsByDeveloper(ID_DEVELOPER)).resolves.toEqual([]);
    });

    it("only reads the tenant column, filtered on this developer and nobody else's", async () => {
      const lookup = resolving([]);
      db.select.mockReturnValueOnce(lookup);

      await service.findTenantIdsByDeveloper(ID_DEVELOPER);

      expect(db.select).toHaveBeenCalledWith({ idTenant: developersTenant.idTenant });
      expect(lookup.from).toHaveBeenCalledWith(developersTenant);
      const { sql, params } = render(lookup.where.mock.calls[0][0]);
      expect(sql).toMatch(/"id_developer" = \$1/);
      expect(params).toEqual([ID_DEVELOPER]);
    });

    it('propagates database failures', async () => {
      const failure = new Error('connection lost');
      db.select.mockReturnValueOnce(rejecting(failure));

      await expect(service.findTenantIdsByDeveloper(ID_DEVELOPER)).rejects.toBe(failure);
    });
  });

  describe('create', () => {
    const dto = { idDeveloper: ID_DEVELOPER, idTenant: ID_TENANT };
    const linkRow = { idDeveloper: ID_DEVELOPER, idTenant: ID_TENANT, role: 'owner', creationDate: new Date(0) };

    describe('when the link is created', () => {
      let write: any;

      beforeEach(() => {
        write = resolving([linkRow]);
        db.insert.mockReturnValueOnce(write);
      });

      it('inserts into developers_tenant with the owner role by default', async () => {
        await service.create(dto);

        expect(db.insert).toHaveBeenCalledWith(developersTenant);
        expect(write.values).toHaveBeenCalledWith({ role: 'owner', idDeveloper: ID_DEVELOPER, idTenant: ID_TENANT });
      });

      it('returns the created row', async () => {
        await expect(service.create(dto)).resolves.toBe(linkRow);
      });

      it('records a single SUCCESS log, attributed to the developer who is linked', async () => {
        await service.create(dto);

        expect(logs.record).toHaveBeenCalledTimes(1);
        expect(logs.record).toHaveBeenCalledWith({
          status: 'SUCCESS',
          type: 'API_OPERATION',
          description: 'Linked developer to tenant as "owner"',
          entityType: 'developers_tenant',
          entityId: 'dev-1:tenant-1',
          idTenant: ID_TENANT,
          actorType: 'developer',
          actorId: ID_DEVELOPER,
        });
      });

      it('words the log with the role actually stored, not the one it asked for', async () => {
        db.insert.mockReset();
        db.insert.mockReturnValueOnce(resolving([{ ...linkRow, role: 'admin' }]));

        await service.create(dto);

        expect(logs.record).toHaveBeenCalledWith(
          expect.objectContaining({ description: 'Linked developer to tenant as "admin"' }),
        );
      });
    });


    describe('when the insert fails', () => {
      const failure = Object.assign(
        new Error('duplicate key value violates unique constraint "developers_tenant_pkey"'),
        { code: '23505' },
      );

      beforeEach(() => {
        db.insert.mockReturnValueOnce(rejecting(failure));
      });

      it('rethrows the original error untouched, so callers can still read its code', async () => {
        await expect(service.create(dto)).rejects.toBe(failure);
      });

      it('records a single FAILURE log with the cause and the database error code', async () => {
        await service.create(dto).catch(() => undefined);

        expect(logs.record).toHaveBeenCalledTimes(1);
        expect(logs.record).toHaveBeenCalledWith({
          status: 'FAILURE',
          type: 'API_OPERATION',
          description: 'Failed to link developer dev-1 to tenant tenant-1',
          entityType: 'developers_tenant',
          entityId: 'dev-1:tenant-1',
          idTenant: ID_TENANT,
          actorType: 'developer',
          actorId: ID_DEVELOPER,
          metadata: { error: failure.message, code: '23505' },
        });
      });

      it('never records a SUCCESS log', async () => {
        await service.create(dto).catch(() => undefined);

        expect(logs.record).not.toHaveBeenCalledWith(expect.objectContaining({ status: 'SUCCESS' }));
      });
    });
  });

  describe('dependency injection', () => {
    it('is wired with the DRIZZLE database and the LogsService through the Nest container', async () => {
      db.insert.mockReturnValueOnce(
        resolving([{ idDeveloper: ID_DEVELOPER, idTenant: ID_TENANT, role: 'owner', creationDate: new Date(0) }]),
      );
      const moduleRef = await Test.createTestingModule({
        providers: [
          DevelopersTenantService,
          { provide: DRIZZLE, useValue: db },
          { provide: LogsService, useValue: logs },
        ],
      }).compile();

      await moduleRef.get(DevelopersTenantService).create({ idDeveloper: ID_DEVELOPER, idTenant: ID_TENANT });

      expect(db.insert).toHaveBeenCalledWith(developersTenant);
      expect(logs.record).toHaveBeenCalledTimes(1);
    });

    // LogsService and DevelopersTenantService inject each other (forwardRef on both sides): check that
    // the real pair still resolves, and that the link and its log both go through the same database.
    it('resolves the circular dependency with the real LogsService', async () => {
      jest.spyOn(console, 'log').mockImplementation(() => undefined);
      const linkWrite = resolving([{ idDeveloper: ID_DEVELOPER, idTenant: ID_TENANT, role: 'owner', creationDate: new Date(0) }]);
      const logWrite = resolving([{ idLog: 'log-1' }]);
      db.insert.mockReturnValueOnce(linkWrite).mockReturnValueOnce(logWrite);
      const moduleRef = await Test.createTestingModule({
        providers: [DevelopersTenantService, LogsService, { provide: DRIZZLE, useValue: db }],
      }).compile();

      await moduleRef.get(DevelopersTenantService).create({ idDeveloper: ID_DEVELOPER, idTenant: ID_TENANT });

      expect(db.insert).toHaveBeenNthCalledWith(1, developersTenant);
      expect(db.insert).toHaveBeenNthCalledWith(2, logsTable);
      expect(logWrite.values).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'SUCCESS', entityType: 'developers_tenant', idTenant: ID_TENANT }),
      );
    });
  });
});





