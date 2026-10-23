import { pgTable, uuid, timestamp, primaryKey, pgEnum } from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { timestampOverride } from '../utils/zod-overrides';
import { developers } from '../users/developers/developers.schema';
import { tenants } from '../tenants/tenants.schema';
import { relations } from 'drizzle-orm';

export const developerTenantRoleEnum = pgEnum('developer_tenant_role', ['owner', 'admin', 'member']);

export const developersTenant = pgTable('developers_tenant', {
    idDeveloper: uuid('id_developer').notNull().references(() => developers.idDeveloper, { onDelete: 'cascade' }),
    idTenant: uuid('id_tenant').notNull().references(() => tenants.idTenant, { onDelete: 'cascade' }),
    role: developerTenantRoleEnum('role').default('member').notNull(),
    creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
    pk: primaryKey({ columns: [table.idDeveloper, table.idTenant] }),
}),);

export type DeveloperTenantRow = typeof developersTenant.$inferSelect;
export type NewDeveloperTenantRow = typeof developersTenant.$inferInsert;

const developerTenantSchema = createSelectSchema(developersTenant, {
    creationDate: timestampOverride,
});
export class DeveloperTenant extends createZodDto(developerTenantSchema) {}


export const developersTenantRelations = relations(developersTenant, ({ one }) => ({
    tenant: one(tenants, {
        fields: [developersTenant.idTenant],
        references: [tenants.idTenant],
    }),
}));