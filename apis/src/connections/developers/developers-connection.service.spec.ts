
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PgDialect } from 'drizzle-orm/pg-core';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { developersConnection } from '../../database/schemas';
import { DevelopersConnectionService } from './developers-connection.service';
 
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


describe('DevelopersConnectionService', () => {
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
  const dev = { idDeveloper: 'dev-1', email: 'jane@acme.test' };
  const connection = { idConnection: 'conn-1', idDeveloper: 'dev-1', provider: 'google', providerId: 'google-sub-1' };
  const actor: any = { type: 'developer', id: 'dev-1', roles: [] };

  let db: any;
  let devService: any;
  let rolesService: any;
  let logs: any;
  let service: DevelopersConnectionService;


  beforeEach(() => {
    db = { select: jest.fn(), insert: jest.fn(), update: jest.fn(), delete: jest.fn() };
    devService = {
      findById: jest.fn<(...args: any[]) => Promise<any>>(),
      findByEmail: jest.fn<(...args: any[]) => Promise<any>>(),
      create: jest.fn<(...args: any[]) => Promise<any>>(),
    };
    rolesService = {}; // injected but not used by this service
    logs = { record: jest.fn(() => Promise.resolve()) };
    service = new DevelopersConnectionService(db, devService, rolesService, logs);
  });


  describe('findOrCreateDeveloperConnection', () => {
    describe('when the provider identity is already linked', () => {
      it('looks the connection up by provider and provider id', async () => {
        const selectQuery = resolving([connection]);
        db.select.mockReturnValueOnce(selectQuery);
        db.update.mockReturnValueOnce(resolving(undefined));
        devService.findById.mockResolvedValue(dev);

        await service.findOrCreateDeveloperConnection(profile, 'tenant-1');

        expect(render(selectQuery.where.mock.calls[0][0]).params).toEqual(['google', 'google-sub-1']);
      });

      it('returns the developer, bumps lastUsedAt and logs a success without creating anything', async () => {
        const updateQuery = resolving(undefined);
        db.select.mockReturnValueOnce(resolving([connection]));
        db.update.mockReturnValueOnce(updateQuery);
        devService.findById.mockResolvedValue(dev);

        await expect(service.findOrCreateDeveloperConnection(profile, 'tenant-1')).resolves.toBe(dev);

        expect(devService.findById).toHaveBeenCalledWith('dev-1');
        expect(updateQuery.set).toHaveBeenCalledWith({ lastUsedAt: expect.any(Date) });
        expect(render(updateQuery.where.mock.calls[0][0]).params).toEqual(['conn-1']);
        expect(logs.record).toHaveBeenCalledTimes(1);
        expect(logs.record).toHaveBeenCalledWith({
          status: 'SUCCESS',
          type: 'API_OPERATION',
          description: 'Developer authenticated via "google" (existing connection)',
          entityType: 'dev_connection',
          idTenant: 'tenant-1',
          entityId: 'conn-1',
          actorType: 'developer',
          actorId: 'dev-1',
        });
        expect(devService.findByEmail).not.toHaveBeenCalled();
        expect(devService.create).not.toHaveBeenCalled();
        expect(db.insert).not.toHaveBeenCalled();
      });

      it('does not require a tenant (developers are not tenant-scoped)', async () => {
        db.select.mockReturnValueOnce(resolving([connection]));
        db.update.mockReturnValueOnce(resolving(undefined));
        devService.findById.mockResolvedValue(dev);

        await expect(service.findOrCreateDeveloperConnection(profile)).resolves.toBe(dev);
      });
    });


    describe('when the provider identity is not linked yet', () => {
      beforeEach(() => {
        db.select.mockReturnValueOnce(resolving([])); // findByProvider: nothing
      });

      it('links the provider to the existing developer (matched by email) without creating one', async () => {
        const insertQuery = resolving([connection]);
        db.insert.mockReturnValueOnce(insertQuery);
        devService.findByEmail.mockResolvedValue(dev);

        await expect(service.findOrCreateDeveloperConnection(profile, 'tenant-1')).resolves.toBe(dev);

        expect(devService.findByEmail).toHaveBeenCalledWith('jane@acme.test');
        expect(devService.create).not.toHaveBeenCalled();
        expect(db.insert).toHaveBeenCalledWith(developersConnection);
        expect(insertQuery.values).toHaveBeenCalledWith({
          idDeveloper: 'dev-1',
          provider: 'google',
          providerId: 'google-sub-1',
          emailAtProvider: 'jane@acme.test',
          rawProfile: { sub: 'google-sub-1' },
        });
        expect(logs.record).toHaveBeenCalledWith({
          status: 'SUCCESS',
          type: 'API_OPERATION',
          description: 'Linked "google" connection to dev',
          entityType: 'dev_connection',
          entityId: 'conn-1',
          actorType: 'developer',
          actorId: 'dev-1',
        });
        expect(logs.record).toHaveBeenCalledWith({
          status: 'SUCCESS',
          type: 'AUTH',
          description: 'Developer authenticated via "google" (linked to existing account)',
          entityType: 'dev_connection',
          entityId: 'dev-1',
          idTenant: 'tenant-1',
          actorType: 'developer',
          actorId: 'dev-1',
        });
      });


      it('creates the developer from the provider profile when the email is unknown, then links it', async () => {
        const created = { idDeveloper: 'dev-2', email: 'jane@acme.test' };
        const insertQuery = resolving([{ ...connection, idConnection: 'conn-2', idDeveloper: 'dev-2' }]);
        db.insert.mockReturnValueOnce(insertQuery);
        devService.findByEmail.mockResolvedValue(null); // what DevelopersService.findByEmail returns when nobody matches
        devService.create.mockResolvedValue(created);

        await expect(service.findOrCreateDeveloperConnection(profile, 'tenant-1')).resolves.toBe(created);

        expect(devService.create).toHaveBeenCalledWith({
          email: 'jane@acme.test',
          emailVerified: true,
          name: 'Doe',
          firstName: 'Jane',
          avatarUrl: 'https://img.test/jane.png',
        });
        expect(insertQuery.values).toHaveBeenCalledWith(expect.objectContaining({ idDeveloper: 'dev-2', provider: 'google' }));
        expect(logs.record).toHaveBeenCalledWith(
          expect.objectContaining({ type: 'AUTH', entityId: 'dev-2', actorId: 'dev-2', idTenant: 'tenant-1' }),
        );
      });


      it('carries the provider emailVerified flag over to the new developer', async () => {
        db.insert.mockReturnValueOnce(resolving([connection]));
        devService.findByEmail.mockResolvedValue(null);
        devService.create.mockResolvedValue(dev);

        await service.findOrCreateDeveloperConnection({ ...profile, emailVerified: false }, 'tenant-1');

        expect(devService.create).toHaveBeenCalledWith(expect.objectContaining({ emailVerified: false }));
      });

      it('propagates a failure to store the link and logs it, without an AUTH success entry', async () => {
        const failure = new Error('connection lost');
        db.insert.mockReturnValueOnce(rejecting(failure));
        devService.findByEmail.mockResolvedValue(dev);

        await expect(service.findOrCreateDeveloperConnection(profile, 'tenant-1')).rejects.toBe(failure);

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
      // controls an IdP account with someone else's unverified email gets linked to that developer account.
      it.failing('does not link an unverified provider email to an existing developer account', async () => {
        db.insert.mockReturnValue(resolving([connection]));
        devService.findByEmail.mockResolvedValue(dev);

        await service.findOrCreateDeveloperConnection({ ...profile, emailVerified: false }, 'tenant-1').catch(() => undefined);

        expect(db.insert).not.toHaveBeenCalled();
      });

      // `!dev` is evaluated after the developer was created, so the "new account" label is unreachable.
      it.failing('labels the audit entry "new account" when the developer was just created', async () => {
        db.insert.mockReturnValue(resolving([{ ...connection, idDeveloper: 'dev-2' }]));
        devService.findByEmail.mockResolvedValue(null);
        devService.create.mockResolvedValue({ idDeveloper: 'dev-2', email: 'jane@acme.test' });

        await service.findOrCreateDeveloperConnection(profile, 'tenant-1');

        expect(logs.record).toHaveBeenCalledWith(
          expect.objectContaining({ type: 'AUTH', description: expect.stringContaining('new account') }),
        );
      });
    });
  });


  describe('link', () => {
    const dto: any = { idDeveloper: 'dev-1', provider: 'google', providerId: 'google-sub-1', emailAtProvider: 'jane@acme.test' };

    it('upserts the connection on (developer, provider), only refreshing lastUsedAt on conflict, and logs a success', async () => {
      const insertQuery = resolving([connection]);
      db.insert.mockReturnValueOnce(insertQuery);

      await expect(service.link(dto, actor)).resolves.toBe(connection);

      expect(db.insert).toHaveBeenCalledWith(developersConnection);
      expect(insertQuery.values).toHaveBeenCalledWith(dto);
      const [conflict] = insertQuery.onConflictDoUpdate.mock.calls[0];
      expect(conflict.target).toEqual([developersConnection.idDeveloper, developersConnection.provider]);
      expect(conflict.set).toEqual({ lastUsedAt: expect.any(Date) });
      expect(logs.record).toHaveBeenCalledWith({
        status: 'SUCCESS',
        type: 'API_OPERATION',
        description: 'Linked "google" connection to dev',
        entityType: 'dev_connection',
        entityId: 'conn-1',
        actorType: 'developer',
        actorId: 'dev-1',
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
        description: 'Failed to link "google" connection for developer dev-1',
        entityType: 'dev_connection',
        entityId: 'dev-1',
        actorType: 'developer',
        actorId: 'dev-1',
        metadata: { error: 'duplicate key' },
      });
    });
  });


  describe('unlink', () => {
    const google = { idConnection: 'conn-g', idDeveloper: 'dev-1', provider: 'google' };
    const github = { idConnection: 'conn-h', idDeveloper: 'dev-1', provider: 'github' };

    it('looks up the identities of the acting developer only', async () => {
      const selectQuery = resolving([google, github]);
      db.select.mockReturnValueOnce(selectQuery);
      db.delete.mockReturnValueOnce(resolving(undefined));

      await service.unlink(actor, 'github');

      expect(render(selectQuery.where.mock.calls[0][0]).params).toEqual(['dev-1']);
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
        description: 'Failed to delete connection for developer dev-1: cannot unlink the last connection.',
        entityType: 'dev_connection',
        entityId: 'dev-1',
        actorType: 'developer',
        actorId: 'dev-1',
      });
    });


    it('throws NotFoundException and logs it when the developer has no connection for that provider', async () => {
      db.select.mockReturnValueOnce(resolving([google, github]));

      await expect(service.unlink(actor, 'azure-ad')).rejects.toThrow(NotFoundException);

      expect(db.delete).not.toHaveBeenCalled();
      expect(logs.record).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'FAILURE',
          description: 'Failed to delete connection for developer dev-1: no connection for provider azure-ad.',
        }),
      );
    });


    it('deletes the connection of that developer and provider and logs a success', async () => {
      const deleteQuery = resolving(undefined);
      db.select.mockReturnValueOnce(resolving([google, github]));
      db.delete.mockReturnValueOnce(deleteQuery);

      await expect(service.unlink(actor, 'github')).resolves.toBeUndefined();

      expect(db.delete).toHaveBeenCalledWith(developersConnection);
      expect(render(deleteQuery.where.mock.calls[0][0]).params).toEqual(['dev-1', 'github']);
      expect(logs.record).toHaveBeenCalledWith({
        status: 'SUCCESS',
        type: 'API_OPERATION',
        description: 'Deleting connection "github" for developer "dev-1"',
        entityType: 'dev_connection',
        entityId: 'conn-h',
        actorType: 'developer',
        actorId: 'dev-1',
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


  describe('findAllByIdDev', () => {
    it('returns every connection of the developer', async () => {
      const rows = [connection, { ...connection, idConnection: 'conn-2', provider: 'github' }];
      const selectQuery = resolving(rows);
      db.select.mockReturnValueOnce(selectQuery);

      await expect(service.findAllByIdDev('dev-1')).resolves.toEqual(rows);

      expect(render(selectQuery.where.mock.calls[0][0]).params).toEqual(['dev-1']);
    });
  });


  describe('updateLastUsedDate', () => {
    it('stamps lastUsedAt on the given connection only', async () => {
      const updateQuery = resolving(undefined);
      db.update.mockReturnValueOnce(updateQuery);

      await expect(service.updateLastUsedDate('conn-1')).resolves.toBeUndefined();

      expect(db.update).toHaveBeenCalledWith(developersConnection);
      expect(updateQuery.set).toHaveBeenCalledWith({ lastUsedAt: expect.any(Date) });
      expect(render(updateQuery.where.mock.calls[0][0]).params).toEqual(['conn-1']);
    });
  });


  describe('delete', () => {
    it('deletes the connection and logs a success attributed to the actor', async () => {
      const deleteQuery = resolving(undefined);
      db.delete.mockReturnValueOnce(deleteQuery);

      await expect(service.delete('conn-1', actor)).resolves.toBeUndefined();

      expect(db.delete).toHaveBeenCalledWith(developersConnection);
      expect(render(deleteQuery.where.mock.calls[0][0]).params).toEqual(['conn-1']);
      expect(logs.record).toHaveBeenCalledWith({
        status: 'SUCCESS',
        type: 'API_OPERATION',
        description: 'Deleted connection conn-1',
        entityType: 'dev_connection',
        entityId: 'conn-1',
        actorType: 'developer',
        actorId: 'dev-1',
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

