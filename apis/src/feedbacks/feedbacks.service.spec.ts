import { Test } from '@nestjs/testing';
import { DrizzleQueryError } from 'drizzle-orm/errors';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DRIZZLE } from '../database/database.module';
import { LogsService } from '../logs/logs.service';
import { feedbacks } from './feedbacks.schema';
import { FeedbacksService } from './feedbacks.service';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['values', 'returning'];


function query(settle: () => Promise<unknown>): any {
  const q: any = { then: (onOk: any, onErr: any) => settle().then(onOk, onErr) };
  for (const method of CHAIN_METHODS) q[method] = jest.fn(() => q);
  return q;
}
const resolving = (result: unknown) => query(() => Promise.resolve(result));
const rejecting = (error: unknown) => query(() => Promise.reject(error));

describe('FeedbacksService', () => {
  const dto: any = {
    idDeveloper: 'dev-1',
    email: 'alice@example.com',
    comment: 'The dashboard is great but the docs are thin',
    rating: 9,
  };
  const storedRow = { idFeedback: 'feedback-1', ...dto, creationDate: new Date(0) };

  let db: any;
  let logs: { record: jest.Mock<(...args: any[]) => Promise<unknown>> };
  let service: FeedbacksService;

  beforeEach(() => {
    db = { insert: jest.fn() };
    logs = { record: jest.fn(() => Promise.resolve()) };
    service = new FeedbacksService(db, logs as any);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });


  describe('create', () => {
    describe('when the feedback is stored', () => {
      let write: any;

      beforeEach(() => {
        write = resolving([storedRow]);
        db.insert.mockReturnValueOnce(write);
      });

      it('inserts the DTO into feedbacks', async () => {
        await service.create(dto);

        expect(db.insert).toHaveBeenCalledWith(feedbacks);
        expect(write.values).toHaveBeenCalledWith(dto);
      });

      it('returns the stored feedback', async () => {
        await expect(service.create(dto)).resolves.toBe(storedRow);
      });

      it('records a single SUCCESS log that points at the stored row and credits the developer', async () => {
        await service.create(dto);

        expect(logs.record).toHaveBeenCalledTimes(1);
        expect(logs.record).toHaveBeenCalledWith({
          status: 'SUCCESS',
          type: 'API_OPERATION',
          description: 'Created feedback',
          entityType: 'feedbacks',
          entityId: 'feedback-1',
          actorType: 'developer',
          actorId: 'dev-1',
        });
      });

      it('keeps the email and the comment of the author out of the log', async () => {
        await service.create(dto);

        const logged = JSON.stringify(logs.record.mock.calls);
        expect(logged).not.toContain(dto.email);
        expect(logged).not.toContain(dto.comment);
      });
    });


    describe('when the insert fails', () => {
      // What the app really gets from drizzle-orm 0.45 + node-postgres: the pg error is wrapped in a
      // DrizzleQueryError whose message embeds the SQL *and the bound values*, and whose SQLSTATE
      // lives on `.cause`, not on the error itself.
      const pgError = Object.assign(
        new Error('insert or update on table "feedbacks" violates foreign key constraint "feedbacks_id_developer_fkey"'),
        { code: '23503' },
      );
      const failure = new DrizzleQueryError(
        'insert into "feedbacks" ("id_feedback", "id_developer", "comment", "email", "rating") values (default, $1, $2, $3, $4)',
        [dto.idDeveloper, dto.comment, dto.email, dto.rating],
        pgError,
      );

      beforeEach(() => {
        db.insert.mockReturnValueOnce(rejecting(failure));
      });

      it('rethrows the original error untouched', async () => {
        await expect(service.create(dto)).rejects.toBe(failure);
      });

      it('records a single FAILURE log credited to the developer, and no SUCCESS log', async () => {
        await service.create(dto).catch(() => undefined);

        expect(logs.record).toHaveBeenCalledTimes(1);
        expect(logs.record).toHaveBeenCalledWith(
          expect.objectContaining({
            status: 'FAILURE',
            type: 'API_OPERATION',
            description: 'Failed to create feedback',
            entityType: 'feedbacks',
            actorType: 'developer',
            actorId: 'dev-1',
          }),
        );
        expect(logs.record).not.toHaveBeenCalledWith(expect.objectContaining({ status: 'SUCCESS' }));
      });

      // `metadata.error` is `err.message`, and a DrizzleQueryError message ends with
      // "params: <every bound value>": the author's email and comment end up in the logs table.
      it.failing('keeps the email and the comment of the author out of the FAILURE log', async () => {
        await service.create(dto).catch(() => undefined);

        const logged = JSON.stringify(logs.record.mock.calls);
        expect(logged).not.toContain(dto.email);
        expect(logged).not.toContain(dto.comment);
      });

      // `metadata.code` is `err.code`, which is undefined on a DrizzleQueryError (the code is on
      // `err.cause.code`): the SQLSTATE never reaches the log.
      it.failing('records the SQLSTATE of the database error in the FAILURE log', async () => {
        await service.create(dto).catch(() => undefined);

        expect(logs.record).toHaveBeenCalledWith(
          expect.objectContaining({ metadata: expect.objectContaining({ code: '23503' }) }),
        );
      });
    });
  });


  describe('dependency injection', () => {
    it('is wired with the DRIZZLE database and the LogsService through the Nest container', async () => {
      db.insert.mockReturnValueOnce(resolving([storedRow]));
      const moduleRef = await Test.createTestingModule({
        providers: [
          FeedbacksService,
          { provide: DRIZZLE, useValue: db },
          { provide: LogsService, useValue: logs },
        ],
      }).compile();

      await moduleRef.get(FeedbacksService).create(dto);

      expect(db.insert).toHaveBeenCalledWith(feedbacks);
      expect(logs.record).toHaveBeenCalledTimes(1);
    });
  });
});


