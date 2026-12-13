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


      

