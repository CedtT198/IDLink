import { pgTable, uuid, varchar, timestamp, boolean } from 'drizzle-orm/pg-core';
import { users } from '../users/users.schema';

export const refreshTokens = pgTable('refresh_tokens', {
    idRefreshToken: uuid('id_refresh_token').defaultRandom().primaryKey(),
    idApplication: uuid('id_application').notNull(),
    idUser: uuid('id_user').notNull().references(() => users.idUser, { onDelete: 'cascade' }),
    tokenHash: varchar('token_hash', { length: 255 }).notNull(),
    isRevoked: boolean('is_revoked').notNull().default(false),
    creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});

export type RefreshToken = typeof refreshTokens.$inferSelect;
export type NewRefreshToken = typeof refreshTokens.$inferInsert;
