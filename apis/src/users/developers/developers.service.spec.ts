import { ConflictException, InternalServerErrorException } from '@nestjs/common';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { developers } from './developers.schema';
import { DevelopersService } from './developers.service';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'values', 'returning', 'set'];


function query(settle: () => Promise<unknown>): any {
  const q: any = { then: (onOk: any, onErr: any) => settle().then(onOk, onErr) };
  for (const method of CHAIN_METHODS) q[method] = jest.fn(() => q);
  return q;
}
const resolving = (result: unknown) => query(() => Promise.resolve(result));
const rejecting = (error: unknown) => query(() => Promise.reject(error));

describe('DevelopersService', () => {
  const dialect = new PgDialect();
  const render = (condition: any) => dialect.sqlToQuery(condition);

  const dev = { idDeveloper: 'dev-1', email: 'dev@acme.test', name: 'Doe', firstName: 'Jane' };
  const actor: any = { type: 'developer', id: 'dev-1', roles: [] };

  let db: any;
  let logs: any;
  let service: DevelopersService;

  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    db = { select: jest.fn(), insert: jest.fn(), update: jest.fn() };
    logs = { record: jest.fn(() => Promise.resolve()) };
    service = new DevelopersService(db, logs);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('findByEmail', () => {
    it('returns the developer with that exact email', async () => {
      const selectQuery = resolving([dev]);
      db.select.mockReturnValueOnce(selectQuery);

      await expect(service.findByEmail('dev@acme.test')).resolves.toBe(dev);

      expect(render(selectQuery.where.mock.calls[0][0]).params).toEqual(['dev@acme.test']);
    });

    it('returns null (not undefined, not an error) when nobody has that email', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      await expect(service.findByEmail('ghost@acme.test')).resolves.toBeNull();
    });
  });

  describe('findById', () => {
    it('returns the developer with that id', async () => {
      const selectQuery = resolving([dev]);
      db.select.mockReturnValueOnce(selectQuery);

      await expect(service.findById('dev-1')).resolves.toBe(dev);

      expect(render(selectQuery.where.mock.calls[0][0]).params).toEqual(['dev-1']);
    });

    // The NotFoundException that used to be thrown here is commented out in the service:
    // callers are expected to handle the null themselves.
    it('returns null when the developer does not exist', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      await expect(service.findById('missing')).resolves.toBeNull();
    });
  });


  describe('create', () => {
    const dto: any = { email: 'dev@acme.test', name: 'Doe', firstName: 'Jane' };

    it('inserts the developer and logs a success attributed to the new account', async () => {
      const insertQuery = resolving([dev]);
      db.insert.mockReturnValueOnce(insertQuery);

      await expect(service.create(dto)).resolves.toBe(dev);

      expect(db.insert).toHaveBeenCalledWith(developers);
      expect(insertQuery.values).toHaveBeenCalledWith(dto);
      expect(logs.record).toHaveBeenCalledTimes(1);
      expect(logs.record).toHaveBeenCalledWith({
        status: 'SUCCESS',
        type: 'API_OPERATION',
        description: 'Created developer account "dev@acme.test"',
        entityType: 'developers',
        entityId: 'dev-1',
        actorType: 'developer',
        actorId: 'dev-1',
      });
    });

    it.each([
      ['directly on the error', (code: string) => Object.assign(new Error('duplicate key value'), { code })],
      ['on the error cause (driver-wrapped errors)', (code: string) => Object.assign(new Error('Failed query'), { cause: { code } })],
    ])('maps a unique-violation (23505) found %s to ConflictException and logs it', async (_where, makeError) => {
      const failure = makeError('23505');
      db.insert.mockReturnValueOnce(rejecting(failure));

      const attempt = service.create(dto);

      await expect(attempt).rejects.toThrow(ConflictException);
      await expect(attempt).rejects.toThrow('This email has already an existing account.');
      expect(logs.record).toHaveBeenCalledWith({
        status: 'FAILURE',
        type: 'API_OPERATION',
        description: 'Failed because this email has already an existing account: "dev@acme.test".',
        entityType: 'developers',
        actorType: 'developer',
        metadata: { error: failure.message, code: '23505' },
      });
    });


    it('hides any other database failure behind a generic InternalServerErrorException, and logs the real one', async () => {
      const failure = new Error('connection to server at "10.0.0.5" lost');
      db.insert.mockReturnValueOnce(rejecting(failure));

      const attempt = service.create(dto);

      await expect(attempt).rejects.toThrow(InternalServerErrorException);
      await expect(attempt).rejects.toThrow('Unable to create developer.');
      await expect(attempt).rejects.not.toThrow('10.0.0.5');
      expect(logs.record).toHaveBeenCalledWith({
        status: 'FAILURE',
        type: 'API_OPERATION',
        description: 'Failed to create developer "dev@acme.test"',
        entityType: 'developers',
        actorType: 'developer',
        metadata: { error: 'connection to server at "10.0.0.5" lost', code: undefined },
      });
    });

    it('does not log a success when the insert fails', async () => {
      db.insert.mockReturnValueOnce(rejecting(new Error('boom')));

      await expect(service.create(dto)).rejects.toThrow(InternalServerErrorException);

      expect(logs.record).toHaveBeenCalledTimes(1);
      expect(logs.record).not.toHaveBeenCalledWith(expect.objectContaining({ status: 'SUCCESS' }));
    });
  });


  describe('update', () => {
    it('looks the developer up, updates only that row and stamps updateDate', async () => {
      const updated = { ...dev, firstName: 'Janet' };
      const updateQuery = resolving([updated]);
      db.select.mockReturnValueOnce(resolving([dev])); // findById
      db.update.mockReturnValueOnce(updateQuery);

      await expect(service.update('dev-1', { firstName: 'Janet' }, actor)).resolves.toBe(updated);

      expect(db.update).toHaveBeenCalledWith(developers);
      expect(updateQuery.set).toHaveBeenCalledWith({ firstName: 'Janet', updateDate: expect.any(Date) });
      expect(render(updateQuery.where.mock.calls[0][0]).params).toEqual(['dev-1']);
    });


    it('logs the changes and attributes the update to the acting developer', async () => {
      const dto = { firstName: 'Janet' };
      db.select.mockReturnValueOnce(resolving([dev]));
      db.update.mockReturnValueOnce(resolving([{ ...dev, ...dto }]));

      await service.update('dev-1', dto, actor);

      expect(logs.record).toHaveBeenCalledTimes(1);
      expect(logs.record).toHaveBeenCalledWith({
        status: 'SUCCESS',
        type: 'API_OPERATION',
        description: 'Updated developer "dev@acme.test"',
        entityType: 'developers',
        entityId: 'dev-1',
        actorType: 'developer',
        actorId: 'dev-1',
        metadata: { changes: dto },
      });
    });


    it('always stamps updateDate itself: a value in the payload cannot override it', async () => {
      const stale = new Date(0);
      const updateQuery = resolving([dev]);
      db.select.mockReturnValueOnce(resolving([dev]));
      db.update.mockReturnValueOnce(updateQuery);

      await service.update('dev-1', { updateDate: stale } as any, actor);

      const [values] = updateQuery.set.mock.calls[0];
      expect(values.updateDate).toBeInstanceOf(Date);
      expect(values.updateDate).not.toBe(stale);
      expect(values.updateDate.getTime()).toBeGreaterThan(stale.getTime());
    });


    it('logs the failure with the actor and rethrows the original error when the update fails', async () => {
      const failure = new Error('connection lost');
      db.select.mockReturnValueOnce(resolving([dev]));
      db.update.mockReturnValueOnce(rejecting(failure));


      await expect(service.update('dev-1', { firstName: 'Janet' }, actor)).rejects.toBe(failure);

      expect(logs.record).toHaveBeenCalledTimes(1);
      expect(logs.record).toHaveBeenCalledWith({
        status: 'FAILURE',
        type: 'API_OPERATION',
        description: 'Failed to update developer dev-1',
        entityType: 'developers',
        entityId: 'dev-1',
        actorType: 'developer',
        actorId: 'dev-1',
        metadata: { error: 'connection lost' },
      });
    });

    // findById() returns null and update() ignores it: today a missing developer ends in a TypeError
    // (reading `.email` of the empty result), which is logged as a failure and surfaces as a 500.
    it.todo('throws NotFoundException when the developer does not exist');

    // PATCH /developers/:id lets a developer change `email` (UpdateDeveloperDto only omits
    // `emailVerified`), and update() keeps `emailVerified` as it was: a new, never-verified address
    // inherits the "verified" flag of the old one.
    it.todo('resets emailVerified to false when the email is changed');
  });
});