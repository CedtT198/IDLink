import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  idUser: uuid('id_user').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 50 }).notNull(),
  firstName: varchar('first_name', { length: 50 }).notNull(),
  phoneNumber: varchar('phone_number', { length: 20 }),
  connection: varchar('connection', { length: 50 }),
  latestLog: timestamp('latest_log', { withTimezone: true }).defaultNow(),
  creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
  updateDate: timestamp('update_date', { withTimezone: true }).defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
