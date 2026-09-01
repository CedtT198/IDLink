import { pgTable, uuid, varchar } from 'drizzle-orm/pg-core';

export const applicationType = pgTable('application_type', {
    idApplicationType: uuid('id_application_type').defaultRandom().primaryKey(),
    name: varchar('name', { length: 50 }).notNull(),
});

export type ApplicationType = typeof applicationType.$inferSelect;
