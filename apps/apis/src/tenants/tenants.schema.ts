import { pgTable, uuid, varchar, timestamp, boolean } from 'drizzle-orm/pg-core';
import { users } from '../users/users.schema';
import { environment } from './environment.schema';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { timestampOverride } from '../utils/zod-overrides';

export const tenants = pgTable('tenants', {
    idTenant: uuid('id_tenant').defaultRandom().primaryKey(),
    name: varchar('name', { length: 50 }).notNull(),
    friendlyName: varchar('friendly_name', { length: 50 }).notNull(),
    logo: varchar('logo', { length: 500 }),
    isCurrent: boolean('is_current').notNull().default(false),
    idUser: uuid('id_user').notNull().references(() => users.idUser, { onDelete: 'cascade' }),
    idEnvironment: uuid('id_environment').notNull().references(() => environment.idEnvironment, { onDelete: 'cascade' }),
    creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
    updateDate: timestamp('update_date', { withTimezone: true }).defaultNow().notNull(),
    lastUse: timestamp('last_used', { withTimezone: true }).defaultNow().notNull(),
});

export type TenantRow = typeof tenants.$inferSelect;
export type NewTenantRow = typeof tenants.$inferInsert;


const tenantSchema = createSelectSchema(tenants, {
    creationDate: timestampOverride,
    updateDate: timestampOverride,
    lastUse: timestampOverride,
});
export class Tenant extends createZodDto(tenantSchema) {}