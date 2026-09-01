import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';

export const mfaType = pgTable('mfa_type', {
    idMfaType: uuid('id_mfa_type').defaultRandom().primaryKey(),
    description: varchar('description', { length: 1000 }).notNull(),
    name: varchar('name', { length: 50 }).notNull(),
});

export type MfaType = typeof mfaType.$inferSelect;
