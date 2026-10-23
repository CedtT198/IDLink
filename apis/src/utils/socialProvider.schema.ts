import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';

export const socialProvider = pgTable('social_provider', {
    idSocialProvider: uuid('id_social_provider').defaultRandom().primaryKey(),
    name: varchar('name', { length: 50 }).notNull(),
});

export type SocialProvider = typeof socialProvider.$inferSelect;
