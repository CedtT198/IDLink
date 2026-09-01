import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';

export const environment = pgTable('environment', {
    idEnvironment: uuid('id_environment').defaultRandom().primaryKey(),
    name: varchar('name', { length: 50 }).notNull(),
});

export type Environment = typeof environment.$inferSelect;
