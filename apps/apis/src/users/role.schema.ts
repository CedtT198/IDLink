import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';

export const roles = pgTable('roles', {
  idRole: uuid('id_role').defaultRandom().primaryKey(),
  name: varchar('name', { length: 50 }).notNull(),
});

export type Roles = typeof roles.$inferSelect;
