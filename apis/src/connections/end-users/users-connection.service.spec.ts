import { BadRequestException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PgDialect } from 'drizzle-orm/pg-core';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { UsersConnectionService } from './users-connection.service';
import { usersConnection } from './users-connection.schema';

/**
 * Fake Drizzle query builder: every chained method returns the same object and
 * awaiting it settles with the given result (or error), like a real query.
 */
const CHAIN_METHODS = ['from', 'where', 'values', 'onConflictDoUpdate', 'returning', 'set'];


function query(settle: () => Promise<unknown>): any {
  const q: any = { then: (onOk: any, onErr: any) => settle().then(onOk, onErr) };
  for (const method of CHAIN_METHODS) q[method] = jest.fn(() => q);
  return q;
}
const resolving = (result: unknown) => query(() => Promise.resolve(result));
const rejecting = (error: unknown) => query(() => Promise.reject(error));

describe('UsersConnectionService', () => {
  const dialect = new PgDialect();
  const render = (condition: any) => dialect.sqlToQuery(condition);

  const profile: any = {
    provider: 'google',
    providerId: 'google-sub-1',
    email: 'jane@acme.test',
    emailVerified: true,
    firstName: 'Jane',
    lastName: 'Doe',
    avatarUrl: 'https://img.test/jane.png',
    rawProfile: { sub: 'google-sub-1' },
  };
  const user = { idUser: 'user-1', email: 'jane@acme.test' };
  const connection = { idConnection: 'conn-1', idUser: 'user-1', provider: 'google', providerId: 'google-sub-1' };
  const actor: any = { type: 'user', id: 'user-1', roles: [] };

  let db: any;
  let usersService: any;
  let logs: any;
  let service: UsersConnectionService;

  beforeEach(() => {
    db = { select: jest.fn(), insert: jest.fn(), update: jest.fn(), delete: jest.fn() };
    usersService = {
      findById: jest.fn<(...args: any[]) => Promise<any>>(),
      belongsToTenant: jest.fn<(...args: any[]) => Promise<boolean>>(),
      findByEmailInTenant: jest.fn<(...args: any[]) => Promise<any>>(),
      create: jest.fn<(...args: any[]) => Promise<any>>(),
    };
    logs = { record: jest.fn(() => Promise.resolve()) };
    service = new UsersConnectionService(db, usersService, logs);
  });


  describe('findOrCreateUserConnection', () => {
    it.each([undefined, ''])('refuses to authenticate without a tenant (%p) and touches nothing', async (idTenant) => {
      const attempt = service.findOrCreateUserConnection(profile, idTenant);

      await expect(attempt).rejects.toThrow(UnauthorizedException);
      await expect(attempt).rejects.toThrow('Missing tenant context.');
      expect(db.select).not.toHaveBeenCalled();
      expect(usersService.findById).not.toHaveBeenCalled();
      expect(logs.record).not.toHaveBeenCalled();
    });


    describe('when the provider identity is already linked', () => {
      it('looks the connection up by provider and provider id', async () => {
        const selectQuery = resolving([connection]);
        db.select.mockReturnValueOnce(selectQuery);
        db.update.mockReturnValueOnce(resolving(undefined));
        usersService.findById.mockResolvedValue(user);
        usersService.belongsToTenant.mockResolvedValue(true);

        await service.findOrCreateUserConnection(profile, 'tenant-1');

        expect(render(selectQuery.where.mock.calls[0][0]).params).toEqual(['google', 'google-sub-1']);
      });


      it('returns the user, bumps lastUsedAt and logs a success when the user belongs to the tenant', async () => {
        const updateQuery = resolving(undefined);
        db.select.mockReturnValueOnce(resolving([connection]));
        db.update.mockReturnValueOnce(updateQuery);
        usersService.findById.mockResolvedValue(user);
        usersService.belongsToTenant.mockResolvedValue(true);

        await expect(service.findOrCreateUserConnection(profile, 'tenant-1')).resolves.toBe(user);

        expect(usersService.findById).toHaveBeenCalledWith('user-1');
        expect(usersService.belongsToTenant).toHaveBeenCalledWith('user-1', 'tenant-1');
        expect(updateQuery.set).toHaveBeenCalledWith({ lastUsedAt: expect.any(Date) });
        expect(render(updateQuery.where.mock.calls[0][0]).params).toEqual(['conn-1']);
        expect(logs.record).toHaveBeenCalledTimes(1);
        expect(logs.record).toHaveBeenCalledWith({
          status: 'SUCCESS',
          type: 'API_OPERATION',
          description: 'User authenticated via "google" (existing connection)',
          entityType: 'users_connection',
          idTenant: 'tenant-1',
          entityId: 'conn-1',
          actorType: 'user',
          actorId: 'user-1',
        });
        expect(usersService.findByEmailInTenant).not.toHaveBeenCalled();
        expect(usersService.create).not.toHaveBeenCalled();
        expect(db.insert).not.toHaveBeenCalled();
      });

      
      it('refuses a user who belongs to another tenant, logs a security failure and does not touch lastUsedAt', async () => {
        db.select.mockReturnValueOnce(resolving([connection]));
        usersService.findById.mockResolvedValue(user);
        usersService.belongsToTenant.mockResolvedValue(false);

        const attempt = service.findOrCreateUserConnection(profile, 'tenant-2');

        await expect(attempt).rejects.toThrow(UnauthorizedException);
        await expect(attempt).rejects.toThrow('This account does not belong to this tenant.');
        expect(db.update).not.toHaveBeenCalled();
        expect(logs.record).toHaveBeenCalledWith({
          status: 'FAILURE',
          type: 'SECURITY',
          description: 'Connection tenant mismatch for provider "google"',
          entityType: 'users_connection',
          idTenant: 'tenant-2',
          entityId: 'conn-1',
          metadata: { expectedTenant: 'tenant-2' },
        });
        expect(logs.record).not.toHaveBeenCalledWith(expect.objectContaining({ status: 'SUCCESS' }));
      });
    });


    describe('when the provider identity is not linked yet', () => {
      beforeEach(() => {
        db.select.mockReturnValueOnce(resolving([])); // findByProvider: nothing
      });

      it('links the provider to the existing user of the tenant (matched by email) without creating a user', async () => {
        const insertQuery = resolving([connection]);
        db.insert.mockReturnValueOnce(insertQuery);
        usersService.findByEmailInTenant.mockResolvedValue(user);

        await expect(service.findOrCreateUserConnection(profile, 'tenant-1')).resolves.toBe(user);

        expect(usersService.findByEmailInTenant).toHaveBeenCalledWith('jane@acme.test', 'tenant-1');
        expect(usersService.create).not.toHaveBeenCalled();
        expect(db.insert).toHaveBeenCalledWith(usersConnection);
        expect(insertQuery.values).toHaveBeenCalledWith({
          idUser: 'user-1',
          provider: 'google',
          providerId: 'google-sub-1',
          emailAtProvider: 'jane@acme.test',
          rawProfile: { sub: 'google-sub-1' },
        });
        expect(logs.record).toHaveBeenCalledWith({
          status: 'SUCCESS',
          type: 'API_OPERATION',
          description: 'Linked "google" connection to user',
          entityType: 'users_connection',
          entityId: 'conn-1',
          actorType: 'user',
          actorId: 'user-1',
        });
        expect(logs.record).toHaveBeenCalledWith({
          status: 'SUCCESS',
          type: 'AUTH',
          description: 'User authenticated via "google" (linked to existing account)',
          entityType: 'users',
          entityId: 'user-1',
          idTenant: 'tenant-1',
          actorType: 'user',
          actorId: 'user-1',
          metadata: { idTenant: 'tenant-1' },
        });
      });


      // NB: this is the contract the service code assumes ("nothing found => falsy").
      // The real UsersService.findByEmailInTenant throws instead: see "known issues" below.
      it('creates the user from the provider profile when the lookup finds nobody, then links it', async () => {
        const created = { idUser: 'user-2', email: 'jane@acme.test' };
        const insertQuery = resolving([{ ...connection, idConnection: 'conn-2', idUser: 'user-2' }]);
        db.insert.mockReturnValueOnce(insertQuery);
        usersService.findByEmailInTenant.mockResolvedValue(undefined);
        usersService.create.mockResolvedValue(created);

        await expect(service.findOrCreateUserConnection(profile, 'tenant-1')).resolves.toBe(created);

        expect(usersService.create).toHaveBeenCalledWith({
          email: 'jane@acme.test',
          emailVerified: true,
          name: 'Doe',
          firstName: 'Jane',
          avatarUrl: 'https://img.test/jane.png',
        });
        expect(insertQuery.values).toHaveBeenCalledWith(expect.objectContaining({ idUser: 'user-2', provider: 'google' }));
        expect(logs.record).toHaveBeenCalledWith(
          expect.objectContaining({ type: 'AUTH', entityType: 'users', entityId: 'user-2', actorId: 'user-2', idTenant: 'tenant-1' }),
        );
      });

      it('propagates a failure to store the link and logs it', async () => {
        const failure = new Error('connection lost');
        db.insert.mockReturnValueOnce(rejecting(failure));
        usersService.findByEmailInTenant.mockResolvedValue(user);

        await expect(service.findOrCreateUserConnection(profile, 'tenant-1')).rejects.toBe(failure);

        expect(logs.record).toHaveBeenCalledWith(expect.objectContaining({ status: 'FAILURE', metadata: { error: 'connection lost' } }));
        expect(logs.record).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'AUTH' }));
      });
    });


    /**
     * Real defects found while writing these tests. `it.failing` passes while the defect exists and
     * starts failing once it is fixed: then change `it.failing` into `it`.
     */
    describe('known issues', () => {
      beforeEach(() => {
        db.select.mockReturnValueOnce(resolving([])); // no linked connection
      });

      // The "only if the IdP verified the email" guard is commented out in the service: anyone who
      // controls an IdP account with someone else's unverified email gets linked to that account.
      it.failing('does not link an unverified provider email to an existing account', async () => {
        db.insert.mockReturnValue(resolving([connection]));
        usersService.findByEmailInTenant.mockResolvedValue(user);

        await service.findOrCreateUserConnection({ ...profile, emailVerified: false }, 'tenant-1').catch(() => undefined);

        expect(db.insert).not.toHaveBeenCalled();
      });

      // UsersService.findByEmailInTenant throws NotFoundException when nobody matches, so a first
      // social login never reaches `usersService.create`.
      it.failing('creates the account when the email is unknown in the tenant', async () => {
        const created = { idUser: 'user-2', email: 'jane@acme.test' };
        db.insert.mockReturnValue(resolving([{ ...connection, idUser: 'user-2' }]));
        usersService.findByEmailInTenant.mockRejectedValue(new NotFoundException('User not found in this tenant.'));
        usersService.create.mockResolvedValue(created);

        await expect(service.findOrCreateUserConnection(profile, 'tenant-1')).resolves.toBe(created);
      });

      // `!user` is evaluated after the user was created, so the "new account" label is unreachable.
      it.failing('labels the audit entry "new account" when the user was just created', async () => {
        db.insert.mockReturnValue(resolving([{ ...connection, idUser: 'user-2' }]));
        usersService.findByEmailInTenant.mockResolvedValue(undefined);
        usersService.create.mockResolvedValue({ idUser: 'user-2', email: 'jane@acme.test' });

        await service.findOrCreateUserConnection(profile, 'tenant-1');

        expect(logs.record).toHaveBeenCalledWith(
          expect.objectContaining({ type: 'AUTH', description: expect.stringContaining('new account') }),
        );
      });
    });
  });


  describe('link', () => {
    const dto: any = { idUser: 'user-1', provider: 'google', providerId: 'google-sub-1', emailAtProvider: 'jane@acme.test' };

    it('upserts the connection on (user, provider), only refreshing lastUsedAt on conflict, and logs a success', async () => {
      const insertQuery = resolving([connection]);
      db.insert.mockReturnValueOnce(insertQuery);

      await expect(service.link(dto, actor)).resolves.toBe(connection);

      expect(db.insert).toHaveBeenCalledWith(usersConnection);
      expect(insertQuery.values).toHaveBeenCalledWith(dto);
      const [conflict] = insertQuery.onConflictDoUpdate.mock.calls[0];
      expect(conflict.target).toEqual([usersConnection.idUser, usersConnection.provider]);
      expect(conflict.set).toEqual({ lastUsedAt: expect.any(Date) });
      expect(logs.record).toHaveBeenCalledWith({
        status: 'SUCCESS',
        type: 'API_OPERATION',
        description: 'Linked "google" connection to user',
        entityType: 'users_connection',
        entityId: 'conn-1',
        actorType: 'user',
        actorId: 'user-1',
      });
    });

    it('logs a failure attributed to the actor and rethrows when the insert fails', async () => {
      const failure = new Error('duplicate key');
      db.insert.mockReturnValueOnce(rejecting(failure));

      await expect(service.link(dto, actor)).rejects.toBe(failure);

      expect(logs.record).toHaveBeenCalledTimes(1);
      expect(logs.record).toHaveBeenCalledWith({
        status: 'FAILURE',
        type: 'API_OPERATION',
        description: 'Failed to link "google" connection for user user-1',
        entityType: 'users_connection',
        entityId: 'user-1',
        actorType: 'user',
        actorId: 'user-1',
        metadata: { error: 'duplicate key' },
      });
    });
  });

  describe('unlink', () => {
    const google = { idConnection: 'conn-g', idUser: 'user-1', provider: 'google' };
    const github = { idConnection: 'conn-h', idUser: 'user-1', provider: 'github' };

    it('looks up the identities of the acting user only', async () => {
      const selectQuery = resolving([google, github]);
      db.select.mockReturnValueOnce(selectQuery);
      db.delete.mockReturnValueOnce(resolving(undefined));

      await service.unlink(actor, 'github');

      expect(render(selectQuery.where.mock.calls[0][0]).params).toEqual(['user-1']);
    });

    it.each([
      ['their only connection', [google]],
      ['no connection at all', []],
    ])('refuses to unlink %s, logs it and deletes nothing', async (_label, identities) => {
      db.select.mockReturnValueOnce(resolving(identities));

      await expect(service.unlink(actor, 'google')).rejects.toThrow(BadRequestException);

      expect(db.delete).not.toHaveBeenCalled();
      expect(logs.record).toHaveBeenCalledWith({
        status: 'FAILURE',
        type: 'API_OPERATION',
        description: 'Failed to delete connection for user user-1: cannot unlink the last connection.',
        entityType: 'users_connection',
        entityId: 'user-1',
        actorType: 'user',
        actorId: 'user-1',
      });
    });


    it('throws NotFoundException and logs it when the user has no connection for that provider', async () => {
      db.select.mockReturnValueOnce(resolving([google, github]));

      await expect(service.unlink(actor, 'azure-ad')).rejects.toThrow(NotFoundException);

      expect(db.delete).not.toHaveBeenCalled();
      expect(logs.record).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'FAILURE',
          description: 'Failed to delete connection for user user-1: no connection for provider azure-ad.',
        }),
      );
    });

    it('deletes the connection of that user and provider and logs a success', async () => {
      const deleteQuery = resolving(undefined);
      db.select.mockReturnValueOnce(resolving([google, github]));
      db.delete.mockReturnValueOnce(deleteQuery);

      await expect(service.unlink(actor, 'github')).resolves.toBeUndefined();

      expect(db.delete).toHaveBeenCalledWith(usersConnection);
      expect(render(deleteQuery.where.mock.calls[0][0]).params).toEqual(['user-1', 'github']);
      expect(logs.record).toHaveBeenCalledWith({
        status: 'SUCCESS',
        type: 'API_OPERATION',
        description: 'Deleting connection "github" for user "user-1"',
        entityType: 'users_connection',
        entityId: 'conn-h',
        actorType: 'user',
        actorId: 'user-1',
      });
    });
  });

  describe('findByProvider', () => {
    it('returns the connection matching the provider and provider id', async () => {
      const selectQuery = resolving([connection]);
      db.select.mockReturnValueOnce(selectQuery);

      await expect(service.findByProvider('google', 'google-sub-1')).resolves.toBe(connection);

      expect(render(selectQuery.where.mock.calls[0][0]).params).toEqual(['google', 'google-sub-1']);
    });

    it('returns undefined when there is none', async () => {
      db.select.mockReturnValueOnce(resolving([]));

      await expect(service.findByProvider('google', 'unknown')).resolves.toBeUndefined();
    });
  });

  describe('findAllByIdUser', () => {
    it('returns every connection of the user', async () => {
      const rows = [connection, { ...connection, idConnection: 'conn-2', provider: 'github' }];
      const selectQuery = resolving(rows);
      db.select.mockReturnValueOnce(selectQuery);

      await expect(service.findAllByIdUser('user-1')).resolves.toEqual(rows);

      expect(render(selectQuery.where.mock.calls[0][0]).params).toEqual(['user-1']);
    });
  });

  describe('updateLastUsedDate', () => {
    it('stamps lastUsedAt on the given connection only', async () => {
      const updateQuery = resolving(undefined);
      db.update.mockReturnValueOnce(updateQuery);

      await expect(service.updateLastUsedDate('conn-1')).resolves.toBeUndefined();

      expect(db.update).toHaveBeenCalledWith(usersConnection);
      expect(updateQuery.set).toHaveBeenCalledWith({ lastUsedAt: expect.any(Date) });
      expect(render(updateQuery.where.mock.calls[0][0]).params).toEqual(['conn-1']);
    });
  });

  describe('delete', () => {
    it('deletes the connection and logs a success attributed to the actor', async () => {
      const deleteQuery = resolving(undefined);
      db.delete.mockReturnValueOnce(deleteQuery);

      await expect(service.delete('conn-1', actor)).resolves.toBeUndefined();

      expect(db.delete).toHaveBeenCalledWith(usersConnection);
      expect(render(deleteQuery.where.mock.calls[0][0]).params).toEqual(['conn-1']);
      expect(logs.record).toHaveBeenCalledWith({
        status: 'SUCCESS',
        type: 'API_OPERATION',
        description: 'Deleted connection conn-1',
        entityType: 'users_connection',
        entityId: 'conn-1',
        actorType: 'user',
        actorId: 'user-1',
      });
    });

    it('logs the failure and rethrows when the delete fails', async () => {
      const failure = new Error('foreign key violation');
      db.delete.mockReturnValueOnce(rejecting(failure));

      await expect(service.delete('conn-1', actor)).rejects.toBe(failure);

      expect(logs.record).toHaveBeenCalledTimes(1);
      expect(logs.record).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'FAILURE',
          description: 'Failed to delete connection conn-1',
          metadata: { error: 'foreign key violation' },
        }),
      );
    });
  });
});