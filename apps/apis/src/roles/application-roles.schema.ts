import { pgTable, uuid, varchar } from 'drizzle-orm/pg-core';
import { applications } from '../applications/applications.schema';

export const applicationRoles = pgTable('application_roles', {
  idApplicationRole: uuid('id_application_roles').defaultRandom().primaryKey(),
  idApplication: uuid('id_application').notNull().references(() => applications.idApplication, { onDelete: 'cascade' }),
  name: varchar('name', { length: 50 }).notNull(),
  description: varchar('description', { length: 500 })
});

export type ApplicationRole = typeof applicationRoles.$inferSelect;
export type NewApplicationRole = typeof applicationRoles.$inferInsert;