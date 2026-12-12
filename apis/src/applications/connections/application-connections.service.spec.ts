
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

  describe('findAllByIdApplication', () => {
    const rows = [
      {
        idExternalProviders: 'provider-1',
        idApplication: ID_APPLICATION,
        externalProvider: { idExternalProviders: 'provider-1', name: 'Google', description: 'Sign in with Google' },
      },
      {
        idExternalProviders: 'provider-2',
        idApplication: ID_APPLICATION,
        externalProvider: { idExternalProviders: 'provider-2', name: 'Facebook', description: 'Sign in with Facebook' },
      },
    ];

    it('returns the connections of the application with their provider', async () => {
      db.select.mockReturnValueOnce(resolving(rows));

      await expect(service.findAllByIdApplication(ID_APPLICATION)).resolves.toBe(rows);
    });

    it('returns an empty list when the application has no connection', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      await expect(service.findAllByIdApplication(ID_APPLICATION)).resolves.toEqual([]);
    });

    it('selects the connection ids and only the id, name and description of the provider', async () => {
      db.select.mockReturnValueOnce(resolving(rows));

      await service.findAllByIdApplication(ID_APPLICATION);

      expect(db.select).toHaveBeenCalledWith({
        idExternalProviders: applicationConnections.idExternalProviders,
        idApplication: applicationConnections.idApplication,
        externalProvider: {
          idExternalProviders: externalProviders.idExternalProviders,
          name: externalProviders.name,
          description: externalProviders.description,
        },
      });
    });

    it('joins each connection to its provider on the provider id', async () => {
      const lookup = resolving(rows);
      db.select.mockReturnValueOnce(lookup);

      await service.findAllByIdApplication(ID_APPLICATION);

      expect(lookup.from).toHaveBeenCalledWith(applicationConnections);
      expect(lookup.innerJoin).toHaveBeenCalledTimes(1);
      const [joinedTable, condition] = lookup.innerJoin.mock.calls[0];
      expect(joinedTable).toBe(externalProviders);
      expect(render(condition).sql).toBe(
        '"external_providers"."id_external_providers" = "application_connections"."id_external_providers"',
      );
    });

    it("only returns the connections of the requested application, never another one's", async () => {
      const lookup = resolving(rows);
      db.select.mockReturnValueOnce(lookup);

      await service.findAllByIdApplication(ID_APPLICATION);

      const { sql, params } = render(lookup.where.mock.calls[0][0]);
      expect(sql).toBe('"application_connections"."id_application" = $1');
      expect(params).toEqual([ID_APPLICATION]);
    });

    it('does not write a log (public read)', async () => {
      db.select.mockReturnValueOnce(resolving(rows));

      await service.findAllByIdApplication(ID_APPLICATION);

      expect(logs.record).not.toHaveBeenCalled();
    });

    it('propagates database failures', async () => {
      const failure = new Error('connection lost');
      db.select.mockReturnValueOnce(rejecting(failure));

      await expect(service.findAllByIdApplication(ID_APPLICATION)).rejects.toBe(failure);
    });
  });

  describe('create', () => {
    const dto = { idApplication: ID_APPLICATION, idExternalProviders: ID_PROVIDER };
    const createdRow = { idApplication: ID_APPLICATION, idExternalProviders: ID_PROVIDER };

    describe('when the connection is created', () => {
      let write: any;

      beforeEach(() => {
        write = resolving([createdRow]);
        db.insert.mockReturnValueOnce(write);
      });

      it('inserts the application / provider pair', async () => {
        await service.create(dto, ID_TENANT, actor);

        expect(db.insert).toHaveBeenCalledWith(applicationConnections);
        expect(write.values).toHaveBeenCalledWith(dto);
      });

      it('returns the created row', async () => {
        await expect(service.create(dto, ID_TENANT, actor)).resolves.toBe(createdRow);
      });

      it('records a single SUCCESS log scoped to the tenant and the application, attributed to the actor', async () => {
        await service.create(dto, ID_TENANT, actor);

        expect(logs.record).toHaveBeenCalledTimes(1);
        expect(logs.record).toHaveBeenCalledWith({
          status: 'SUCCESS',
          type: 'API_OPERATION',
          description: `Turn on external provider 'provider-1' for application "app-1"`,
          entityType: 'application_connections',
          entityId: 'app-1:provider-1',
          idTenant: ID_TENANT,
          idApplication: ID_APPLICATION,
          actorType: 'developer',
          actorId: 'dev-1',
        });
      });
    });

    describe('when the insert fails', () => {
      const failure = Object.assign(
        new Error('duplicate key value violates unique constraint "application_connections_pkey"'),
        { code: '23505' },
      );

      beforeEach(() => {
        db.insert.mockReturnValueOnce(rejecting(failure));
      });

      it('rethrows the original error untouched, so callers can still read its code', async () => {
        await expect(service.create(dto, ID_TENANT, actor)).rejects.toBe(failure);
      });

      it('records a single FAILURE log with the cause and the database error code', async () => {
        await service.create(dto, ID_TENANT, actor).catch(() => undefined);

        expect(logs.record).toHaveBeenCalledTimes(1);
        expect(logs.record).toHaveBeenCalledWith({
          status: 'FAILURE',
          type: 'API_OPERATION',
          description: `Failed to turn on external provider 'provider-1' for application "app-1"`,
          entityType: 'application_connections',
          entityId: 'app-1:provider-1',
          idTenant: ID_TENANT,
          idApplication: ID_APPLICATION,
          actorType: 'developer',
          actorId: 'dev-1',
          metadata: { error: failure.message, code: '23505' },
        });
      });

      it('never records a SUCCESS log', async () => {
        await service.create(dto, ID_TENANT, actor).catch(() => undefined);

        expect(logs.record).not.toHaveBeenCalledWith(expect.objectContaining({ status: 'SUCCESS' }));
      });
    });
  });

  describe('delete', () => {
    describe('when the connection is deleted', () => {
      let removal: any;

      beforeEach(() => {
        removal = resolving(undefined);
        db.delete.mockReturnValueOnce(removal);
      });

      it('deletes from application_connections', async () => {
        await service.delete(ID_APPLICATION, ID_PROVIDER, ID_TENANT, actor);

        expect(db.delete).toHaveBeenCalledWith(applicationConnections);
      });

      it('targets exactly one application / provider pair (never every connection of the application)', async () => {
        await service.delete(ID_APPLICATION, ID_PROVIDER, ID_TENANT, actor);

        const { sql, params } = render(removal.where.mock.calls[0][0]);
        expect(sql).toMatch(/"id_application" = \$1/);
        expect(sql).toMatch(/"id_external_providers" = \$2/);
        expect(sql).toMatch(/ and /);
        expect(params).toEqual([ID_APPLICATION, ID_PROVIDER]);
      });

      it('resolves with no value', async () => {
        await expect(service.delete(ID_APPLICATION, ID_PROVIDER, ID_TENANT, actor)).resolves.toBeUndefined();
      });

      it('records a single SUCCESS log scoped to the tenant and the application, attributed to the actor', async () => {
        await service.delete(ID_APPLICATION, ID_PROVIDER, ID_TENANT, actor);

        expect(logs.record).toHaveBeenCalledTimes(1);
        expect(logs.record).toHaveBeenCalledWith({
          status: 'SUCCESS',
          type: 'API_OPERATION',
          description: `Turn off external provider 'provider-1' for application "app-1"`,
          entityType: 'application_connections',
          entityId: 'app-1:provider-1',
          idApplication: ID_APPLICATION,
          idTenant: ID_TENANT,
          actorType: 'developer',
          actorId: 'dev-1',
        });
      });
    });

    describe('when the delete fails', () => {
      const failure = Object.assign(new Error('connection terminated'), { code: '57P01' });

      beforeEach(() => {
        db.delete.mockReturnValueOnce(rejecting(failure));
      });

      it('rethrows the original error untouched', async () => {
        await expect(service.delete(ID_APPLICATION, ID_PROVIDER, ID_TENANT, actor)).rejects.toBe(failure);
      });

      it('records a single FAILURE log with the cause and the database error code', async () => {
        await service.delete(ID_APPLICATION, ID_PROVIDER, ID_TENANT, actor).catch(() => undefined);

        expect(logs.record).toHaveBeenCalledTimes(1);
        expect(logs.record).toHaveBeenCalledWith({
          status: 'FAILURE',
          type: 'API_OPERATION',
          description: `Failed to turn off external provider 'provider-1' for application "app-1"`,
          entityType: 'application_connections',
          entityId: 'app-1:provider-1',
          idApplication: ID_APPLICATION,
          idTenant: ID_TENANT,
          actorType: 'developer',
          actorId: 'dev-1',
          metadata: { error: 'connection terminated', code: '57P01' },
        });
      });

      it('never records a SUCCESS log', async () => {
        await service.delete(ID_APPLICATION, ID_PROVIDER, ID_TENANT, actor).catch(() => undefined);

        expect(logs.record).not.toHaveBeenCalledWith(expect.objectContaining({ status: 'SUCCESS' }));
      });
    });
  });

  describe('dependency injection', () => {
    it('is wired with the DRIZZLE database and the LogsService through the Nest container', async () => {
      db.delete.mockReturnValueOnce(resolving(undefined));
      const moduleRef = await Test.createTestingModule({
        providers: [
          ApplicationConnectionsService,
          { provide: DRIZZLE, useValue: db },
          { provide: LogsService, useValue: logs },
        ],
      }).compile();

      await moduleRef.get(ApplicationConnectionsService).delete(ID_APPLICATION, ID_PROVIDER, ID_TENANT, actor);

      expect(db.delete).toHaveBeenCalledWith(applicationConnections);
      expect(logs.record).toHaveBeenCalledTimes(1);
    });
  });
});















