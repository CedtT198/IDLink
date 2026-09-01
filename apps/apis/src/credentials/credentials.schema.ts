import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';
import { users } from '../users/users.schema';

export const credentials = pgTable('credentials', {
    idCredential: uuid('id_credential').defaultRandom().primaryKey(),
    idUser: uuid('id_user').notNull().unique().references(() => users.idUser, { onDelete: 'cascade' }),
    passwordHash: varchar('password_hash', { length: 255 }).notNull().unique(),
    algorithm: varchar('algorithm', { length: 20 }).notNull().default("argon2id"),
    creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
    updateDate: timestamp('update_date', { withTimezone: true }).defaultNow().notNull(),
});

export type Credential = typeof credentials.$inferSelect;
export type NewCredential = typeof credentials.$inferInsert;
