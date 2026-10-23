import { pgTable, varchar, timestamp, integer, jsonb, pgEnum, uuid } from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-zod';
import { timestampOverride } from '../utils/zod-overrides';
import { createZodDto } from 'nestjs-zod';
import { applications } from '../applications/applications.schema';
import { users } from '../users/users.schema';
import { tenants } from '../tenants/tenants.schema';
import { developers } from '../users/developers/developers.schema';
import z from 'zod';

// enums
export const logStatusEnum = pgEnum('log_status', [
    'SUCCESS',
    'FAILURE',
    'PENDING',
]);

// Le "type" affiché dans l'UI (ex: "API operation", "Auth", "Audit"...)
// Ajoutez/renommez les valeurs selon vos besoins réels
export const logTypeEnum = pgEnum('log_type', [
    'API_OPERATION',
    'AUTH',
    'SYSTEM',
    'SECURITY'
]);

export const actorTypeEnum = pgEnum('actor_type', [
    'user',
    'developer'
]);

// schema
export const logs = pgTable('logs', {
    idLog: uuid('id_log').defaultRandom().primaryKey(),
    creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
    status: logStatusEnum('status').notNull().default('SUCCESS'),
    type: logTypeEnum('type').notNull(),
    description: varchar('description', { length: 255 }).notNull(),

    actorType: actorTypeEnum('actor_type'),
    actorId: uuid('actor_id'),

    // allow filters 'users', 'applications', 'tenants'...
    entityType: varchar('entity_type', { length: 100 }),
    entityId: varchar('entity_id', { length: 100 }),
    idApplication: uuid('id_application').references(() => applications.idApplication, { onDelete: 'set null' }),
    idUser: uuid('id_user').references(() => users.idUser, { onDelete: 'set null' }),
    idTenant: uuid('id_tenant').references(() => tenants.idTenant, { onDelete: 'set null' }),
    idDeveloper: uuid('id_developer').references(() => developers.idDeveloper, { onDelete: 'set null' }),

    // optional data
    ipAddress: varchar('ip_address', { length: 45 }),
    endpoint: varchar('endpoint', { length: 255 }),
    method: varchar('method', { length: 10 }),
    durationMs: integer('duration_ms'),

    metadata: jsonb('metadata'),
});

export type LogRow = typeof logs.$inferSelect;
export type NewLogRow = typeof logs.$inferInsert;


const logSchema = createSelectSchema(logs, {
    creationDate: timestampOverride,
    metadata: z
        .object({})
        .catchall(z.any())
        .nullable(),
});
export class Log extends createZodDto(logSchema) {}