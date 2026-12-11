import { InternalServerErrorException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DRIZZLE } from '../../database/database.module';
import { LogsService } from '../../logs/logs.service';
import { loginDesigns } from './login-design.schema';
import { LoginDesignService } from './login-design.service';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'set', 'values', 'returning'];


function query(settle: () => Promise<unknown>): any {
  const q: any = { then: (onOk: any, onErr: any) => settle().then(onOk, onErr) };
  for (const method of CHAIN_METHODS) q[method] = jest.fn(() => q);
  return q;
}
const resolving = (result: unknown) => query(() => Promise.resolve(result));
const rejecting = (error: unknown) => query(() => Promise.reject(error));

describe('LoginDesignService', () => {
  const dialect = new PgDialect();
  const render = (condition: any) => dialect.sqlToQuery(condition);

  const ID_TENANT = 'tenant-1';
  const actor: any = { type: 'developer', id: 'dev-1', roles: [] };
  const dto: any = {
    colors: { primary: '#696cff', background: '#ffffff' },
    fonts: { family: 'Inter', size: 14 },
    borders: { radius: 8 },
  };
  const existing = { idLoginDesign: 'design-1', idTenant: ID_TENANT, ...dto };

  let db: any;
  let logs: { record: jest.Mock<(...args: any[]) => Promise<unknown>> };
  let service: LoginDesignService;

  beforeEach(() => {
    db = { select: jest.fn(), insert: jest.fn(), update: jest.fn() };
    logs = { record: jest.fn(() => Promise.resolve()) };
    service = new LoginDesignService(db, logs as any);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });


  describe('upsert', () => {
    describe('when the tenant already has a design', () => {
      const updatedRow = { ...existing, colors: { primary: '#000000' } };
      let lookup: any;
      let write: any;

      beforeEach(() => {
        lookup = resolving([existing]);
        write = resolving([updatedRow]);
        db.select.mockReturnValueOnce(lookup);
        db.update.mockReturnValueOnce(write);
      });

      it("looks the design up by tenant, and only that tenant's", async () => {
        await service.upsert(ID_TENANT, dto, actor);

        expect(lookup.from).toHaveBeenCalledWith(loginDesigns);
        expect(render(lookup.where.mock.calls[0][0]).params).toEqual([ID_TENANT]);
      });


      it('updates the existing row instead of inserting a second one', async () => {
        await service.upsert(ID_TENANT, dto, actor);

        expect(db.update).toHaveBeenCalledWith(loginDesigns);
        expect(db.insert).not.toHaveBeenCalled();
      });

      it('writes the three design parts of the DTO', async () => {
        await service.upsert(ID_TENANT, dto, actor);

        expect(write.set).toHaveBeenCalledWith(
          expect.objectContaining({ colors: dto.colors, fonts: dto.fonts, borders: dto.borders }),
        );
      });


      it('restricts the update to the rows of the tenant', async () => {
        await service.upsert(ID_TENANT, dto, actor);

        expect(render(write.where.mock.calls[0][0]).params).toEqual([ID_TENANT]);
      });

      it('never lets the payload move the design to another tenant', async () => {
        const hostile = { ...dto, idTenant: 'other-tenant', idLoginDesign: 'other-design' };

        await service.upsert(ID_TENANT, hostile, actor);

        const written = write.set.mock.calls[0][0];
        expect(written).not.toHaveProperty('idTenant');
        expect(written).not.toHaveProperty('idLoginDesign');
      });

      it('returns the updated row', async () => {
        await expect(service.upsert(ID_TENANT, dto, actor)).resolves.toBe(updatedRow);
      });

      it('records a SUCCESS log about the existing design, attributed to the actor', async () => {
        await service.upsert(ID_TENANT, dto, actor);

        expect(logs.record).toHaveBeenCalledTimes(1);
        expect(logs.record).toHaveBeenCalledWith({
          status: 'SUCCESS',
          type: 'API_OPERATION',
          description: 'Updating end-user login design',
          entityType: 'login-design',
          idTenant: ID_TENANT,
          entityId: 'design-1',
          actorType: 'developer',
          actorId: 'dev-1',
        });
      });


      // The table has an `update_date` column (default now) that is only filled at insert time, so
      // it never moves afterwards. Other services set `updateDate: new Date()` in their updates.
      it.failing('refreshes updateDate when the design is updated', async () => {
        await service.upsert(ID_TENANT, dto, actor);

        expect(write.set.mock.calls[0][0]).toHaveProperty('updateDate');
      });

      describe('when the update fails', () => {
        const failure = new Error('deadlock detected');

        beforeEach(() => {
          db.update.mockReset();
          db.update.mockReturnValueOnce(rejecting(failure));
        });

        it('answers with a generic 500 that does not leak the database error', async () => {
          const call = service.upsert(ID_TENANT, dto, actor);

          await expect(call).rejects.toBeInstanceOf(InternalServerErrorException);
          await expect(call).rejects.toThrow('Unable to create/update the design.');
          await expect(call).rejects.not.toThrow('deadlock');
        });


        it('records a single FAILURE log carrying the cause, and no SUCCESS log', async () => {
          await service.upsert(ID_TENANT, dto, actor).catch(() => undefined);

          expect(logs.record).toHaveBeenCalledTimes(1);
          expect(logs.record).toHaveBeenCalledWith({
            status: 'FAILURE',
            type: 'API_OPERATION',
            description: 'Failed to create/update login design',
            entityType: 'login-design',
            idTenant: ID_TENANT,
            entityId: 'design-1',
            actorType: 'developer',
            actorId: 'dev-1',
            metadata: { error: 'deadlock detected' },
          });
        });

        it('reports the failure on the server console', async () => {
          await service.upsert(ID_TENANT, dto, actor).catch(() => undefined);

          expect(console.error).toHaveBeenCalledWith('Failed to create/update the login design', failure);
        });
      });
    });


    describe('when the tenant has no design yet', () => {
      const createdRow = { idLoginDesign: 'design-new', idTenant: ID_TENANT, ...dto };
      let write: any;

      beforeEach(() => {
        write = resolving([createdRow]);
        db.select.mockReturnValueOnce(resolving([]));
        db.insert.mockReturnValueOnce(write);
      });

      it('inserts a row for the tenant instead of updating', async () => {
        await service.upsert(ID_TENANT, dto, actor);

        expect(db.insert).toHaveBeenCalledWith(loginDesigns);
        expect(db.update).not.toHaveBeenCalled();
      });

      it('inserts the tenant id and the three design parts', async () => {
        await service.upsert(ID_TENANT, dto, actor);

        expect(write.values).toHaveBeenCalledWith({
          idTenant: ID_TENANT,
          colors: dto.colors,
          fonts: dto.fonts,
          borders: dto.borders,
        });
      });


      it('takes the tenant from the argument, never from the payload', async () => {
        await service.upsert(ID_TENANT, { ...dto, idTenant: 'other-tenant' }, actor);

        expect(write.values.mock.calls[0][0].idTenant).toBe(ID_TENANT);
      });

      it('returns the created row', async () => {
        await expect(service.upsert(ID_TENANT, dto, actor)).resolves.toBe(createdRow);
      });

      it('records a SUCCESS log about the new design, attributed to the actor', async () => {
        await service.upsert(ID_TENANT, dto, actor);

        expect(logs.record).toHaveBeenCalledTimes(1);
        expect(logs.record).toHaveBeenCalledWith({
          status: 'SUCCESS',
          type: 'API_OPERATION',
          description: 'New end-user login design',
          entityType: 'login-design',
          idTenant: ID_TENANT,
          entityId: 'design-new',
          actorType: 'developer',
          actorId: 'dev-1',
        });
      });


      describe('when the insert fails', () => {
        // Realistic case: two first saves racing, the second one hits login_designs_tenant_unique.
        const failure = Object.assign(
          new Error('duplicate key value violates unique constraint "login_designs_tenant_unique"'),
          { code: '23505' },
        );

        beforeEach(() => {
          db.insert.mockReset();
          db.insert.mockReturnValueOnce(rejecting(failure));
        });

        // The catch block reads `existing.idLoginDesign`, but on this path `existing` is undefined:
        // the handler itself throws a TypeError, so the caller gets that instead of the intended 500
        // and the FAILURE log is never written.
        it.failing('answers with a generic 500', async () => {
          const call = service.upsert(ID_TENANT, dto, actor);

          await expect(call).rejects.toBeInstanceOf(InternalServerErrorException);
          await expect(call).rejects.toThrow('Unable to create/update the design.');
        });

        it.failing('records a FAILURE log carrying the cause', async () => {
          await service.upsert(ID_TENANT, dto, actor).catch(() => undefined);

          expect(logs.record).toHaveBeenCalledWith(
            expect.objectContaining({
              status: 'FAILURE',
              idTenant: ID_TENANT,
              metadata: { error: failure.message },
            }),
          );
        });

        it('never records a SUCCESS log', async () => {
          await service.upsert(ID_TENANT, dto, actor).catch(() => undefined);

          expect(logs.record).not.toHaveBeenCalledWith(expect.objectContaining({ status: 'SUCCESS' }));
        });
      });
    });



    describe('when the lookup itself fails', () => {
      // The lookup runs outside the try block: the raw database error comes out, unlogged.
      it('propagates the database error as is', async () => {
        const failure = new Error('connection lost');
        db.select.mockReturnValueOnce(rejecting(failure));

        await expect(service.upsert(ID_TENANT, dto, actor)).rejects.toBe(failure);
        expect(db.insert).not.toHaveBeenCalled();
        expect(db.update).not.toHaveBeenCalled();
        expect(logs.record).not.toHaveBeenCalled();
      });
    });
  });


  describe('findByTenant', () => {
    it('returns the design of the tenant', async () => {
      db.select.mockReturnValueOnce(resolving([existing]));

      await expect(service.findByTenant(ID_TENANT)).resolves.toBe(existing);
    });

    it('filters on the requested tenant only', async () => {
      const lookup = resolving([existing]);
      db.select.mockReturnValueOnce(lookup);

      await service.findByTenant(ID_TENANT);

      expect(lookup.from).toHaveBeenCalledWith(loginDesigns);
      expect(render(lookup.where.mock.calls[0][0]).params).toEqual([ID_TENANT]);
    });

    
    it('returns undefined, and does not throw, when the tenant has no design yet', async () => {
      db.select.mockReturnValueOnce(resolving([]));
 
      await expect(service.findByTenant(ID_TENANT)).resolves.toBeUndefined();
    });
 
    it('does not write a log (this read is public and called on every login page)', async () => {
      db.select.mockReturnValueOnce(resolving([existing]));
 
      await service.findByTenant(ID_TENANT);
 
      expect(logs.record).not.toHaveBeenCalled();
    });
 
    it('propagates database failures', async () => {
      const failure = new Error('connection lost');
      db.select.mockReturnValueOnce(rejecting(failure));
 
      await expect(service.findByTenant(ID_TENANT)).rejects.toBe(failure);
    });
  });
 
  describe('dependency injection', () => {
    it('is wired with the DRIZZLE database and the LogsService through the Nest container', async () => {
      db.select.mockReturnValueOnce(resolving([existing]));
      const moduleRef = await Test.createTestingModule({
        providers: [
          LoginDesignService,
          { provide: DRIZZLE, useValue: db },
          { provide: LogsService, useValue: logs },
        ],
      }).compile();
 
      const resolved = moduleRef.get(LoginDesignService);
 
      await expect(resolved.findByTenant(ID_TENANT)).resolves.toBe(existing);
      expect(db.select).toHaveBeenCalledTimes(1);
    });
  });
});
 
Claude a terminé la réponse
