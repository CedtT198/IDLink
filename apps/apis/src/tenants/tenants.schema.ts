import { pgTable, uuid, varchar, timestamp, boolean } from 'drizzle-orm/pg-core';
import { users } from '../users/users.schema';
import { environment } from './environment.schema';

export const tenants = pgTable('tenants', {
    idTenant: uuid('id_tenant').defaultRandom().primaryKey(),
    name: varchar('name', { length: 50 }).notNull(),
    isUsingSso: boolean('is_using_sso').notNull().default(false),
    idUser: uuid('id_user').notNull().references(() => users.idUser, { onDelete: 'cascade' }),
    idEnvironment: uuid('id_environment').notNull().references(() => environment.idEnvironment, { onDelete: 'cascade' }),
    creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
    updateDate: timestamp('update_date', { withTimezone: true }).defaultNow().notNull(),
});

export type Tenant = typeof tenants.$inferSelect;
export type NewTenant = typeof tenants.$inferInsert;