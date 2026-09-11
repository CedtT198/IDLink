import { pgTable, uuid, varchar, timestamp, jsonb, unique } from 'drizzle-orm/pg-core';
import { users } from '../users/users.schema';

export const usersConnection = pgTable('users_connection', {
    idConnection: uuid('id_connection').defaultRandom().primaryKey(),
    idUser: uuid('id_user').notNull().references(() => users.idUser, { onDelete: 'cascade' }),
    provider: varchar('provider', { length: 50 }).notNull(),      // 'google' | 'azure-ad' | 'keycloak' | 'local'
    providerId: varchar('provider_id', { length: 255 }).notNull(), // le `sub` renvoyé par l'IdP
    emailAtProvider: varchar('email_at_provider', { length: 255 }),
    rawProfile: jsonb('raw_profile'), // utile pour debug / futures migrations de claims
    creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
    lastUsedAt: timestamp('last_used_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
    uniqueProviderIdentity: unique('users_connection_id_user_provider_unique').on(table.idUser, table.provider),
    uniqueProviderAccount: unique('users_connection_provider_provider_id_unique').on(table.provider, table.providerId),
}));

export type UserConnection = typeof usersConnection.$inferSelect;
export type NewUserConnection = typeof usersConnection.$inferInsert;