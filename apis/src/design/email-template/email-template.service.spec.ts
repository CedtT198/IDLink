import { InternalServerErrorException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DRIZZLE } from '../../database/database.module';
import { LogsService } from '../../logs/logs.service';
import { emailTemplates } from './email-template.schema';
import { EmailTemplateService } from './email-template.service';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'limit', 'set', 'values', 'returning'];


function query(settle: () => Promise<unknown>): any {
  const q: any = { then: (onOk: any, onErr: any) => settle().then(onOk, onErr) };
  for (const method of CHAIN_METHODS) q[method] = jest.fn(() => q);
  return q;
}
const resolving = (result: unknown) => query(() => Promise.resolve(result));
const rejecting = (error: unknown) => query(() => Promise.reject(error));


describe('EmailTemplateService', () => {
  const dialect = new PgDialect();
  const render = (condition: any) => dialect.sqlToQuery(condition);

  const ID_TENANT = 'tenant-1';
  const actor: any = { type: 'developer', id: 'dev-1', roles: [] };
  const dto: any = {
    content: { subject: 'Hello', body: 'Body' },
    colors: { pageBackground: '#ffffff' },
    style: { family: 'Inter', align: 'left' },
  };
  const existing = { idEmailTemplate: 'tpl-1', idTenant: ID_TENANT, ...dto };

  let db: any;
  let logs: { record: jest.Mock<(...args: any[]) => Promise<unknown>> };
  let service: EmailTemplateService;

  beforeEach(() => {
    db = { select: jest.fn(), insert: jest.fn(), update: jest.fn() };
    logs = { record: jest.fn(() => Promise.resolve()) };
    service = new EmailTemplateService(db, logs as any);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });


  describe('upsert', () => {
    describe('when the tenant already has a template', () => {
      const updatedRow = { ...existing, content: { subject: 'Updated' } };
      let lookup: any;
      let write: any;

      beforeEach(() => {
        lookup = resolving([existing]);
        write = resolving([updatedRow]);
        db.select.mockReturnValueOnce(lookup);
        db.update.mockReturnValueOnce(write);
      });

      it("looks the template up by tenant, and only that tenant's", async () => {
        await service.upsert(ID_TENANT, dto, actor);

        expect(lookup.from).toHaveBeenCalledWith(emailTemplates);
        expect(render(lookup.where.mock.calls[0][0]).params).toEqual([ID_TENANT]);
        expect(lookup.limit).toHaveBeenCalledWith(1);
      });

      it('updates the existing row instead of inserting a second one', async () => {
        await service.upsert(ID_TENANT, dto, actor);

        expect(db.update).toHaveBeenCalledWith(emailTemplates);
        expect(db.insert).not.toHaveBeenCalled();
      });

      it('writes the three design parts of the DTO', async () => {
        await service.upsert(ID_TENANT, dto, actor);

        expect(write.set).toHaveBeenCalledWith(
          expect.objectContaining({ content: dto.content, colors: dto.colors, style: dto.style }),
        );
      });


      it('restricts the update to the rows of the tenant', async () => {
        await service.upsert(ID_TENANT, dto, actor);

        expect(render(write.where.mock.calls[0][0]).params).toEqual([ID_TENANT]);
      });

      it('never lets the payload move the template to another tenant', async () => {
        const hostile = { ...dto, idTenant: 'other-tenant', idEmailTemplate: 'other-template' };

        await service.upsert(ID_TENANT, hostile, actor);

        const written = write.set.mock.calls[0][0];
        expect(written).not.toHaveProperty('idTenant');
        expect(written).not.toHaveProperty('idEmailTemplate');
      });

      it('returns the updated row', async () => {
        await expect(service.upsert(ID_TENANT, dto, actor)).resolves.toBe(updatedRow);
      });

      it('records a SUCCESS log about the existing template, attributed to the actor', async () => {
        await service.upsert(ID_TENANT, dto, actor);


        expect(logs.record).toHaveBeenCalledTimes(1);
        expect(logs.record).toHaveBeenCalledWith(
          expect.objectContaining({
            status: 'SUCCESS',
            type: 'API_OPERATION',
            description: 'Updating end-user email template design',
            idTenant: ID_TENANT,
            entityId: 'tpl-1',
            actorType: 'developer',
            actorId: 'dev-1',
          }),
        );
      });

      // The table has an `update_date` column (default now) that is only filled at insert time, so
      // it never moves afterwards. Other services set `updateDate: new Date()` in their updates.
      it.failing('refreshes updateDate when the template is updated', async () => {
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
          await expect(call).rejects.toThrow('Unable to create/update the email template.');
          await expect(call).rejects.not.toThrow('deadlock');
        });

        it('records a single FAILURE log carrying the cause, and no SUCCESS log', async () => {
          await service.upsert(ID_TENANT, dto, actor).catch(() => undefined);

          expect(logs.record).toHaveBeenCalledTimes(1);
          expect(logs.record).toHaveBeenCalledWith(
            expect.objectContaining({
              status: 'FAILURE',
              type: 'API_OPERATION',
              idTenant: ID_TENANT,
              entityId: 'tpl-1',
              actorType: 'developer',
              actorId: 'dev-1',
              metadata: { error: 'deadlock detected' },
            }),
          );
        });

        it('reports the failure on the server console', async () => {
          await service.upsert(ID_TENANT, dto, actor).catch(() => undefined);

          expect(console.error).toHaveBeenCalledWith('Failed to create/update the email template', failure);
        });
      });
    });


    describe('when the tenant has no template yet', () => {
      const createdRow = { idEmailTemplate: 'tpl-new', idTenant: ID_TENANT, ...dto };
      let write: any;

      beforeEach(() => {
        write = resolving([createdRow]);
        db.select.mockReturnValueOnce(resolving([]));
        db.insert.mockReturnValueOnce(write);
      });

      it('inserts a row for the tenant instead of updating', async () => {
        await service.upsert(ID_TENANT, dto, actor);

        expect(db.insert).toHaveBeenCalledWith(emailTemplates);
        expect(db.update).not.toHaveBeenCalled();
      });

      it('inserts the tenant id and the three design parts', async () => {
        await service.upsert(ID_TENANT, dto, actor);

        expect(write.values).toHaveBeenCalledWith({
          idTenant: ID_TENANT,
          content: dto.content,
          colors: dto.colors,
          style: dto.style,
        });
      });

      it('takes the tenant from the argument, never from the payload', async () => {
        await service.upsert(ID_TENANT, { ...dto, idTenant: 'other-tenant' }, actor);

        expect(write.values.mock.calls[0][0].idTenant).toBe(ID_TENANT);
      });

      it('returns the created row', async () => {
        await expect(service.upsert(ID_TENANT, dto, actor)).resolves.toBe(createdRow);
      });


      it('records a SUCCESS log about the new template, attributed to the actor', async () => {
        await service.upsert(ID_TENANT, dto, actor);

        expect(logs.record).toHaveBeenCalledTimes(1);
        expect(logs.record).toHaveBeenCalledWith(
          expect.objectContaining({
            status: 'SUCCESS',
            type: 'API_OPERATION',
            description: 'New end-user email template',
            idTenant: ID_TENANT,
            entityId: 'tpl-new',
            actorType: 'developer',
            actorId: 'dev-1',
          }),
        );
      });


      describe('when the insert fails', () => {
        const failure = new Error('connection terminated');

        beforeEach(() => {
          db.insert.mockReset();
          db.insert.mockReturnValueOnce(rejecting(failure));
        });

        // The catch block reads `existing.idEmailTemplate`, but on this path `existing` is undefined:
        // the handler itself throws a TypeError, so the caller gets that instead of the intended 500
        // and the FAILURE log is never written.
        it.failing('answers with a generic 500', async () => {
          const call = service.upsert(ID_TENANT, dto, actor);

          await expect(call).rejects.toBeInstanceOf(InternalServerErrorException);
          await expect(call).rejects.toThrow('Unable to create/update the email template.');
        });


        it.failing('records a FAILURE log carrying the cause', async () => {
          await service.upsert(ID_TENANT, dto, actor).catch(() => undefined);

          expect(logs.record).toHaveBeenCalledWith(
            expect.objectContaining({
              status: 'FAILURE',
              idTenant: ID_TENANT,
              metadata: { error: 'connection terminated' },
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
    it('returns the template of the tenant', async () => {
      db.select.mockReturnValueOnce(resolving([existing]));

      await expect(service.findByTenant(ID_TENANT)).resolves.toBe(existing);
    });

    it('filters on the requested tenant only', async () => {
      const lookup = resolving([existing]);
      db.select.mockReturnValueOnce(lookup);

      await service.findByTenant(ID_TENANT);

      expect(lookup.from).toHaveBeenCalledWith(emailTemplates);
      expect(render(lookup.where.mock.calls[0][0]).params).toEqual([ID_TENANT]);
    });

    it('returns undefined, and does not throw, when the tenant has no template yet', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      await expect(service.findByTenant(ID_TENANT)).resolves.toBeUndefined();
    });

    it('propagates database failures', async () => {
      const failure = new Error('connection lost');
      db.select.mockReturnValueOnce(rejecting(failure));

      await expect(service.findByTenant(ID_TENANT)).rejects.toBe(failure);
    });
  });


  describe('dependency injection', () => {
    it('is wired with the DRIZZLE database and the LogsService through the Nest container', async () => {
      const lookup = resolving([existing]);
      db.select.mockReturnValueOnce(lookup);
      const moduleRef = await Test.createTestingModule({
        providers: [
          EmailTemplateService,
          { provide: DRIZZLE, useValue: db },
          { provide: LogsService, useValue: logs },
        ],
      }).compile();

      const resolved = moduleRef.get(EmailTemplateService);

      await expect(resolved.findByTenant(ID_TENANT)).resolves.toBe(existing);
      expect(db.select).toHaveBeenCalledTimes(1);
    });
  });
});