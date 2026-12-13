import { InternalServerErrorException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { DrizzleQueryError } from 'drizzle-orm/errors';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DRIZZLE } from '../database/database.module';
import { usersApplication } from './users-application.schema';
import { UsersApplicationService } from './users-application.service';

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


describe('UsersApplicationService', () => {
  const dto = { idUser: 'user-1', idApplication: 'app-1' };
  const linkRow = { ...dto, creationDate: new Date(0) };

  let db: any;
  let service: UsersApplicationService;

  beforeEach(() => {
    db = { insert: jest.fn() };
    service = new UsersApplicationService(db);
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('create', () => {
    describe('when the link is stored', () => {
      let write: any;

      beforeEach(() => {
        write = resolving([linkRow]);
        db.insert.mockReturnValueOnce(write);
      });

      it('inserts the user / application pair into users_application', async () => {
        await service.create(dto);

        expect(db.insert).toHaveBeenCalledTimes(1);
        expect(db.insert).toHaveBeenCalledWith(usersApplication);
        expect(write.values).toHaveBeenCalledWith({ idUser: 'user-1', idApplication: 'app-1' });
      });

      it('returns the stored link', async () => {
        await expect(service.create(dto)).resolves.toBe(linkRow);
      });

      it('stays silent on the server console', async () => {
        await service.create(dto);

        expect(console.log).not.toHaveBeenCalled();
      });
    });

    describe('when the insert fails', () => {
      // What the app really gets from drizzle-orm + node-postgres: the pg error wrapped in a
      // DrizzleQueryError whose message embeds the SQL and the bound values.
      const pgError = Object.assign(
        new Error('insert or update on table "users_application" violates foreign key constraint'),
        { code: '23503' },
      );
      const failure = new DrizzleQueryError(
        'insert into "users_application" ("id_user", "id_application", "creation_date") values ($1, $2, default)',
        [dto.idUser, dto.idApplication],
        pgError,
      );

      beforeEach(() => {
        db.insert.mockReturnValueOnce(rejecting(failure));
      });

      it('answers with a generic 500', async () => {
        const call = service.create(dto);

        await expect(call).rejects.toBeInstanceOf(InternalServerErrorException);
        await expect(call).rejects.toThrow('Unable to create user in the application.');
      });

      it('does not leak the SQL, the bound values or the database error to the caller', async () => {
        const error: any = await service.create(dto).catch((e) => e);

        const exposed = JSON.stringify(error.getResponse());
        expect(exposed).not.toContain('insert into');
        expect(exposed).not.toContain(dto.idUser);
        expect(exposed).not.toContain('foreign key');
      });

      it('reports the failure on the server console', async () => {
        await service.create(dto).catch(() => undefined);

        expect(console.log).toHaveBeenCalledTimes(1);
      });

      // The catch block logs a fixed "ERROR CREATING USER" line and drops `err`: neither the cause
      // nor the SQLSTATE (23503 here) is recorded anywhere, so a failure can't be diagnosed afterwards.
      it.todo('keeps the cause of the failure observable (logged, or attached to the exception)');
    });
  });

  describe('dependency injection', () => {
    it('is wired with the DRIZZLE database through the Nest container', async () => {
      db.insert.mockReturnValueOnce(resolving([linkRow]));
      const moduleRef = await Test.createTestingModule({
        providers: [UsersApplicationService, { provide: DRIZZLE, useValue: db }],
      }).compile();

      await expect(moduleRef.get(UsersApplicationService).create(dto)).resolves.toBe(linkRow);
      expect(db.insert).toHaveBeenCalledWith(usersApplication);
    });
  });
});

