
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

  