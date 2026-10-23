import { pgTable, uuid, varchar, timestamp, boolean } from 'drizzle-orm/pg-core';
import { environment, EnvironmentRow, envSchema } from './env/environment.schema';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { timestampOverride } from '../utils/zod-overrides';
import { relations } from 'drizzle-orm';

export const tenants = pgTable('tenants', {
    idTenant: uuid('id_tenant').defaultRandom().primaryKey(),
    name: varchar('name', { length: 50 }).notNull(),
    friendlyName: varchar('friendly_name', { length: 50 }).notNull(),
    logo: varchar('logo', { length: 500 }),
    isCurrent: boolean('is_current').notNull().default(false),
    useMfaMail: boolean('use_mfa_mail').notNull().default(false),
    useMfaPhoneMessage: boolean('use_mfa_phone_message').notNull().default(false),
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



export const tenantsRelations = relations(tenants, ({ one }) => ({
    environment: one(environment, {
        fields: [tenants.idEnvironment],
        references: [environment.idEnvironment],
    }),
}));

export type TenantWithEnvironmentRow = TenantRow & { environment: EnvironmentRow };

const tenantWithEnvironmentSchema = tenantSchema.extend({
    environment: envSchema,
});
export class TenantWithEnvironment extends createZodDto(tenantWithEnvironmentSchema) {}