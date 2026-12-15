import { readFileSync } from 'fs';
import { join } from 'path';
import * as ts from 'typescript';
import { getTableName } from 'drizzle-orm';
import { PgDialect } from 'drizzle-orm/pg-core';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { applicationTypes } from '../applications/type/application-type.schema';
import { externalProviders } from '../database/schemas';
import { mfa } from '../mfa/mfa.schema';
import { developersTenant } from '../tenant-developers/developers-tenant.schema';
import { environment } from '../tenants/env/environment.schema';
import { tenants } from '../tenants/tenants.schema';
import { developers } from '../users/developers/developers.schema';

/**
 * init-system-data.ts is a one-shot CLI script (`npm run init:system-data`): it exports nothing and
 * calls `bootstrap()` as soon as it is imported, and that call has no `.catch`, so a failure becomes an
 * unhandled rejection a test cannot observe. To drive it, this spec loads the real source with its
 * final auto-run line turned into an export; everything else in the file runs as written.
 * (The file is evaluated outside Jest's instrumentation: it will not show up in coverage reports.)
 */
const SCRIPT = join(__dirname, 'init-system-data.ts');


function loadBootstrap(): () => Promise<void> {
  const source = readFileSync(SCRIPT, 'utf8');
  const exported = source.replace(/^bootstrap\(\)[^\n]*$/m, 'exports.__bootstrap = bootstrap;');
  if (exported === source) throw new Error('init-system-data.ts no longer ends with a bootstrap() call: adapt loadBootstrap()');
  const { outputText } = ts.transpileModule(exported, {
    fileName: SCRIPT,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  const moduleExports: any = {};
  // `require` is Jest's: the relative imports of the script resolve from this folder, like the script's own.
  new Function('exports', 'require', outputText)(moduleExports, require);
  return moduleExports.__bootstrap;
}

// Stand-ins for the injection tokens and the heavy collaborators of the script.
class ApplicationsService {}
class CredentialsService {}
class DevelopersService {}
const DRIZZLE = Symbol('DRIZZLE');
const HYDRA_PUBLIC_SERVICE = Symbol('HYDRA_PUBLIC_SERVICE');

const name = (table: any) => getTableName(table);


const ENV_KEYS = ['ADMIN_EMAIL', 'ADMIN_PASSWORD', 'DASHBOARD_FRONT_URL', 'PUBLIC_AUTH_FRONT_URL', 'HYDRA_PUBLIC_REDIRECT_URI'];
const DEFAULT_ENV: Record<string, string | undefined> = {
  ADMIN_EMAIL: 'root@idlink.test',
  ADMIN_PASSWORD: 'S3cret!pass',
  DASHBOARD_FRONT_URL: 'https://dashboard.idlink.test',
  PUBLIC_AUTH_FRONT_URL: 'https://auth.idlink.test',
  HYDRA_PUBLIC_REDIRECT_URI: 'https://hydra.idlink.test/callback',
};


interface InsertCall {
  table: string;
  values: any;
  conflictIgnored: boolean;
  returning: boolean;
}

describe('init-system-data script', () => {
  const dialect = new PgDialect();
  const savedEnv: Record<string, string | undefined> = {};

  const ENV_ROW = { idEnvironment: 'env-1' };
  const TENANT_ROW = { idTenant: 'tenant-1' };
  const TYPE_ROW = { idApplicationType: 'type-1' };
  const LINK_ROW = { idDeveloper: 'dev-1', idTenant: 'tenant-1', role: 'owner' };
  const ADMIN_APP = { clientId: 'admin-client', clientSecret: 'admin-secret' };
  const PUBLIC_APP = { clientId: 'public-client', clientSecret: 'public-secret' };

  /** Runs the script against fakes and reports what it did. */
  async function run(options: { rows?: Record<string, any[]>; env?: Record<string, string | undefined>; appCreate?: (dto: any) => Promise<any> } = {}) {
    for (const key of ENV_KEYS) {
      const value = key in (options.env ?? {}) ? options.env![key] : DEFAULT_ENV[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }

    const events: string[] = [];
    const rows: Record<string, any[]> = {
      [name(environment)]: [ENV_ROW],
      [name(applicationTypes)]: [TYPE_ROW],
      [name(tenants)]: [TENANT_ROW],
      [name(developersTenant)]: [LINK_ROW],
      [name(developers)]: [],
      ...options.rows,
    };

    const inserts: InsertCall[] = [];
    const selects: { table: string; where?: any }[] = [];
    const db: any = {
      insert: jest.fn((table: any) => {
        const call: InsertCall = { table: name(table), values: undefined, conflictIgnored: false, returning: false };
        inserts.push(call);
        events.push(`insert:${call.table}`);
        const q: any = {
          values: jest.fn((values: any) => ((call.values = values), q)),
          onConflictDoNothing: jest.fn(() => ((call.conflictIgnored = true), q)),
          returning: jest.fn(() => ((call.returning = true), q)),
          then: (onOk: any, onErr: any) => Promise.resolve(call.returning ? rows[call.table] ?? [] : undefined).then(onOk, onErr),
        };
        return q;
      }),
      select: jest.fn(() => ({
        from: jest.fn((table: any) => {
          const call: { table: string; where?: any } = { table: name(table) };
          selects.push(call);
          events.push(`select:${call.table}`);
          const q: any = {
            where: jest.fn((condition: any) => ((call.where = condition), q)),
            then: (onOk: any, onErr: any) => Promise.resolve(rows[call.table] ?? []).then(onOk, onErr),
          };
          return q;
        }),
      })),
    };

    const devService = {
      create: jest.fn(async (dto: any) => (events.push('developer-created'), { idDeveloper: 'dev-1', ...dto })),
    };
    const credService = { setDevPassword: jest.fn(async (..._args: any[]) => void events.push('password-set')) };
    const appResults: Record<string, any> = { 'default-admin-app': ADMIN_APP, 'default-public-app': PUBLIC_APP };
    const appService = {
      create: jest.fn(
        (options.appCreate ?? (async (dto: any) => (events.push(`app-created:${dto.name}`), appResults[dto.name]))) as (
          ...args: any[]
        ) => Promise<any>,
      ),
    };
    const hydraPublic = { label: 'hydra-public' };
    const services = new Map<unknown, unknown>([
      [DRIZZLE, db],
      [DevelopersService, devService],
      [CredentialsService, credService],
      [ApplicationsService, appService],
      [HYDRA_PUBLIC_SERVICE, hydraPublic],
    ]);
    const app = {
      get: jest.fn((token: unknown) => services.get(token)),
      close: jest.fn(async () => void events.push('close')),
    };
    const createApplicationContext = jest.fn(async () => (events.push('context-created'), app));
    const seedSubscriptionCatalog = jest.fn(async (..._args: any[]) => void events.push('seed:subscription'));

    jest.resetModules();
    jest.doMock('@nestjs/core', () => ({ NestFactory: { createApplicationContext } }));
    jest.doMock('../app.module', () => ({ AppModule: class AppModule {} }));
    jest.doMock('../applications/applications.service', () => ({ ApplicationsService }));
    jest.doMock('../credentials/credentials.service', () => ({ CredentialsService }));
    jest.doMock('../users/developers/developers.service', () => ({ DevelopersService }));
    jest.doMock('../database/database.module', () => ({ DRIZZLE }));
    jest.doMock('../hydra/hydra.module', () => ({ HYDRA_PUBLIC_SERVICE }));
    jest.doMock('../subscription/subscription.seed', () => ({ seedSubscriptionCatalog }));

    let failure: any;
    try {
      await loadBootstrap()();
    } catch (error) {
      failure = error;
    }

    return {
      failure,
      events,
      inserts,
      selects,
      db,
      app,
      createApplicationContext,
      seedSubscriptionCatalog,
      devService,
      credService,
      appService,
      hydraPublic,
      into: (table: any) => inserts.filter((insert) => insert.table === name(table)),
    };
  }

  beforeEach(() => {
    for (const key of ENV_KEYS) savedEnv[key] = process.env[key];
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      if (savedEnv[key] === undefined) delete process.env[key];
      else process.env[key] = savedEnv[key];
    }
    jest.restoreAllMocks();
  });

  describe('reference data', () => {
    it('opens the application context of AppModule and seeds the subscription catalog with its database, first', async () => {
      const ctx = await run();

      expect(ctx.createApplicationContext).toHaveBeenCalledTimes(1);
      expect(ctx.seedSubscriptionCatalog).toHaveBeenCalledTimes(1);
      expect(ctx.seedSubscriptionCatalog).toHaveBeenCalledWith(ctx.db);
      expect(ctx.events.slice(0, 2)).toEqual(['context-created', 'seed:subscription']);
    });

    it('seeds the three environments', async () => {
      const ctx = await run();

      expect(ctx.into(environment).map((insert) => insert.values.name)).toEqual(['Development', 'Staging', 'Production']);
    });

    it('seeds the three application types', async () => {
      const ctx = await run();

      expect(ctx.into(applicationTypes).map((insert) => insert.values.name)).toEqual([
        'Regular web application',
        'Single page application',
        'Machine to machine',
      ]);
    });

    it('seeds the Google and Facebook external providers', async () => {
      const ctx = await run();

      expect(ctx.into(externalProviders).map((insert) => insert.values.name)).toEqual(['Google', 'Facebook']);
    });

    it('seeds the three MFA methods', async () => {
      const ctx = await run();

      expect(ctx.into(mfa).map((insert) => insert.values.name)).toEqual(['Google Authenticator', 'Mail', 'Phone message']);
    });

    it('gives every seeded row a description', async () => {
      const ctx = await run();

      const seeded = [applicationTypes, externalProviders, mfa].flatMap((table) => ctx.into(table));
      expect(seeded.length).toBe(8);
      for (const insert of seeded) expect(insert.values.description).toEqual(expect.any(String));
    });

    it('can be re-run: every reference row is inserted with ON CONFLICT DO NOTHING', async () => {
      const ctx = await run();

      const seeded = [environment, applicationTypes, externalProviders, mfa].flatMap((table) => ctx.into(table));
      expect(seeded).toHaveLength(11);
      expect(seeded.every((insert) => insert.conflictIgnored)).toBe(true);
    });

    it('seeds the reference data before looking for the admin', async () => {
      const ctx = await run();

      const lastSeed = ctx.events.lastIndexOf(`insert:${name(mfa)}`);
      expect(lastSeed).toBeGreaterThan(-1);
      expect(lastSeed).toBeLessThan(ctx.events.indexOf(`select:${name(developers)}`));
    });
  });

  describe('when the admin developer already exists', () => {
    const existingAdmin = { [name(developers)]: [{ idDeveloper: 'dev-existing' }] };

    it('looks the admin up by the e-mail of ADMIN_EMAIL', async () => {
      const ctx = await run({ rows: existingAdmin });

      const lookup = ctx.selects.find((select) => select.table === name(developers));
      expect(dialect.sqlToQuery(lookup!.where).params).toEqual(['root@idlink.test']);
    });

    it('stops there, without error: nothing else is created', async () => {
      const ctx = await run({ rows: existingAdmin });

      expect(ctx.failure).toBeUndefined();
      expect(ctx.devService.create).not.toHaveBeenCalled();
      expect(ctx.credService.setDevPassword).not.toHaveBeenCalled();
      expect(ctx.appService.create).not.toHaveBeenCalled();
      expect(ctx.into(tenants)).toHaveLength(0);
      expect(ctx.into(developersTenant)).toHaveLength(0);
    });

    it('still seeds the reference data', async () => {
      const ctx = await run({ rows: existingAdmin });

      expect(ctx.seedSubscriptionCatalog).toHaveBeenCalledTimes(1);
      expect(ctx.into(environment)).toHaveLength(3);
      expect(ctx.into(mfa)).toHaveLength(3);
    });

    // The early `return` skips `await app.close()`: the Nest context keeps its database pool (and any
    // other connection) open, so the process hangs instead of exiting.
    it.failing('closes the application context before stopping', async () => {
      const ctx = await run({ rows: existingAdmin });

      expect(ctx.app.close).toHaveBeenCalledTimes(1);
    });
  });

  describe('on a fresh install', () => {
    it('creates the admin developer from ADMIN_EMAIL', async () => {
      const ctx = await run();

      expect(ctx.devService.create).toHaveBeenCalledTimes(1);
      expect(ctx.devService.create).toHaveBeenCalledWith({ email: 'root@idlink.test', name: 'Admin', firstName: 'Admin' });
    });

    it("sets the admin's password from ADMIN_PASSWORD", async () => {
      const ctx = await run();

      expect(ctx.credService.setDevPassword).toHaveBeenCalledTimes(1);
      expect(ctx.credService.setDevPassword).toHaveBeenCalledWith('dev-1', 'S3cret!pass');
    });

    it('creates the admin tenant in the first environment, ignoring an existing one', async () => {
      const ctx = await run();

      const [insert] = ctx.into(tenants);
      expect(insert.values).toEqual({ name: 'admin-tenant', friendlyName: 'Admin tenant', idEnvironment: 'env-1' });
      expect(insert.conflictIgnored).toBe(true);
      expect(insert.returning).toBe(true);
    });

    it('makes the admin the owner of the admin tenant', async () => {
      const ctx = await run();

      const [insert] = ctx.into(developersTenant);
      expect(insert.values).toEqual({ idDeveloper: 'dev-1', idTenant: 'tenant-1', role: 'owner' });
    });

    it('creates the default admin application for the dashboard, on behalf of the admin', async () => {
      const ctx = await run();

      expect(ctx.appService.create).toHaveBeenNthCalledWith(
        1,
        {
          name: 'default-admin-app',
          redirectUris: ['https://dashboard.idlink.test/login-callback'],
          domain: 'default.admin.app.idlink.com',
          idTenant: 'tenant-1',
          idApplicationType: 'type-1',
        },
        { type: 'developer', id: 'dev-1', roles: [] },
      );
    });

    it('creates the default public application with the public Hydra service and its redirect URI', async () => {
      const ctx = await run();

      expect(ctx.appService.create).toHaveBeenNthCalledWith(
        2,
        {
          name: 'default-public-app',
          redirectUris: ['https://auth.idlink.test/login-callback'],
          domain: 'default.public.app.idlink.com',
          idTenant: 'tenant-1',
          idApplicationType: 'type-1',
        },
        { type: 'developer', id: 'dev-1', roles: [] },
        ctx.hydraPublic,
        ['https://hydra.idlink.test/callback'],
      );
    });

    it('prints both applications, so the operator can copy their client id and secret', async () => {
      await run();

      expect(console.log).toHaveBeenCalledWith(ADMIN_APP);
      expect(console.log).toHaveBeenCalledWith(PUBLIC_APP);
    });

    it('creates everything in dependency order, then closes the application context last', async () => {
      const ctx = await run();

      const milestones = [
        'developer-created',
        'password-set',
        `insert:${name(tenants)}`,
        `insert:${name(developersTenant)}`,
        'app-created:default-admin-app',
        'app-created:default-public-app',
        'close',
      ];
      expect(ctx.events.filter((event) => milestones.includes(event))).toEqual(milestones);
      expect(ctx.events[ctx.events.length - 1]).toBe('close');
      expect(ctx.app.close).toHaveBeenCalledTimes(1);
      expect(ctx.failure).toBeUndefined();
    });
  });

  describe('when ADMIN_PASSWORD is missing', () => {
    it.each([
      ['unset', undefined],
      ['empty', ''],
    ])('fails with an explicit error when it is %s, and creates no tenant or application', async (_label, value) => {
      const ctx = await run({ env: { ADMIN_PASSWORD: value } });

      expect(ctx.failure).toEqual(new Error('ADMIN_PASSWORD manquant'));
      expect(ctx.credService.setDevPassword).not.toHaveBeenCalled();
      expect(ctx.into(tenants)).toHaveLength(0);
      expect(ctx.appService.create).not.toHaveBeenCalled();
    });

    // The check runs AFTER `devService.create`: the admin row already exists when the script stops, so
    // the next run sees it, prints "Admin already exists, stopping seed." and never creates the
    // password, the tenant or the two applications.
    it.failing('is detected before the admin developer is created', async () => {
      const ctx = await run({ env: { ADMIN_PASSWORD: undefined } });

      expect(ctx.devService.create).not.toHaveBeenCalled();
    });
  });


  describe('when a step fails', () => {
    it('stops with the original error and does not create the public application', async () => {
      const failure = new Error('hydra unreachable');
      const ctx = await run({ appCreate: async () => Promise.reject(failure) });

      expect(ctx.failure).toBe(failure);
      expect(ctx.appService.create).toHaveBeenCalledTimes(1);
    });

    // There is no try/finally: after any failure the application context is never closed.
    it.todo('closes the application context even when a step fails');

    // `tenants` insert uses onConflictDoNothing().returning(): when "admin-tenant" already exists (for
    // instance a re-run with another ADMIN_EMAIL) it returns [], and `tenant.idTenant` throws a TypeError.
    it.todo('reuses the existing admin tenant instead of crashing');

    // DASHBOARD_FRONT_URL, PUBLIC_AUTH_FRONT_URL and HYDRA_PUBLIC_REDIRECT_URI are read with `!` and not
    // checked: when unset the applications are created with "undefined/login-callback" redirect URIs.
    it.todo('refuses to start when DASHBOARD_FRONT_URL, PUBLIC_AUTH_FRONT_URL or HYDRA_PUBLIC_REDIRECT_URI is missing');

    // ADMIN_EMAIL falls back to a hard-coded real-world address (admin@gmail.com): a deployment that
    // forgets it gets an admin whose password-reset and verification e-mails go to a stranger's mailbox.
    it.todo('requires ADMIN_EMAIL instead of defaulting to admin@gmail.com');
  });
});

























