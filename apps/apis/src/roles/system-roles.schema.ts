import { pgTable, uuid, varchar } from 'drizzle-orm/pg-core';

export const systemRoles = pgTable('system_roles', {
  idSystemRole: uuid('id_system_roles').defaultRandom().primaryKey(),
  name: varchar('name', { length: 50 }).notNull(),
});

export type SystemRoles = typeof systemRoles.$inferSelect;
