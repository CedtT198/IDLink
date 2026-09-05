import { pgTable, uuid, varchar } from 'drizzle-orm/pg-core';
import { applications } from '../applications/applications.schema';

export const roles = pgTable('roles', {
    idRole: uuid('id_role').defaultRandom().primaryKey(),
    idApplication: uuid('id_application').notNull().references(() => applications.idApplication, { onDelete: 'cascade' }),
    name: varchar('name', { length: 50 }).notNull(),
    description: varchar('description', { length: 500 })
});

export type Role = typeof roles.$inferSelect;
export type NewRole = typeof roles.$inferInsert;