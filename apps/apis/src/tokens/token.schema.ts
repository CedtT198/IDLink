import { pgTable, uuid, varchar, timestamp, boolean } from 'drizzle-orm/pg-core';

export const refreshToken = pgTable('refresh_tokens', {
  idRefreshToken: uuid('id_refresh_token').defaultRandom().primaryKey(),
  idApplication: uuid('id_application').notNull(),
  idUser: uuid('id_user').notNull(),
  tokenHash: varchar('token_hash', { length: 255 }).notNull(),
  isRevoked: boolean('is_revoked').notNull().default(false),
  creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});

export type RefreshTokens = typeof refreshToken.$inferSelect;
export type NewRefreshToken = typeof refreshToken.$inferInsert;
