import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';
import { users } from '../users/users.schema';

export const sessions = pgTable('sessions', {
    idSession: uuid('id_session').defaultRandom().primaryKey(),
    idUser: uuid('id_user').notNull().references(() => users.idUser, { onDelete: 'cascade' }),
    ipAddress: varchar('ip_address', { length: 255 }),
    userAgent: varchar('user_agent', { length: 255 }),
    creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
    lastActivityAt: timestamp('last_activity_at', { withTimezone: true }).defaultNow().notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});

export type Session = typeof sessions.$inferSelect;
export type NewSession = typeof sessions.$inferInsert;
