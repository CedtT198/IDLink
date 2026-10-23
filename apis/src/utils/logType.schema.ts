import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';

export const logType = pgTable('log_type', {
    idLogType: uuid('id_log_type').defaultRandom().primaryKey(),
    name: varchar('name', { length: 50 }).notNull(),
});

export type LogType = typeof logType.$inferSelect;
