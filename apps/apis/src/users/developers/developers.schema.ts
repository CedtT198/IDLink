import { pgTable, uuid, varchar, timestamp, boolean } from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { timestampOverride } from '../../utils/zod-overrides';

export const developers = pgTable('developers', {
    idDeveloper: uuid('id_developer').defaultRandom().primaryKey(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    emailVerified: boolean('email_verified').default(false).notNull(),
    name: varchar('name', { length: 50 }),
    firstName: varchar('first_name', { length: 50 }),
    phoneNumber: varchar('phone_number', { length: 20 }),
    avatarUrl: varchar('avatar_url', { length: 500 }),
    latestLog: timestamp('latest_log', { withTimezone: true }).defaultNow(),
    creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
    updateDate: timestamp('update_date', { withTimezone: true }).defaultNow().notNull(),
});

export type DeveloperRow = typeof developers.$inferSelect;
export type NewDeveloperRow = typeof developers.$inferInsert;

const developerSchema = createSelectSchema(developers, {
    creationDate: timestampOverride,
    updateDate: timestampOverride,
    latestLog: timestampOverride,
});
export class Developer extends createZodDto(developerSchema) {}