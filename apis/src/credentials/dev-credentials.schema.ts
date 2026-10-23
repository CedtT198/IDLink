import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { timestampOverride } from '../utils/zod-overrides';
import { developers } from '../users/developers/developers.schema';

export const developerCredentials  = pgTable('dev_credentials', {
    idCredential: uuid('id_credential').defaultRandom().primaryKey(),
    idDeveloper: uuid('id_developer').notNull().unique().references(() => developers.idDeveloper, { onDelete: 'cascade' }),
    passwordHash: varchar('password_hash', { length: 255 }).notNull().unique(),
    algorithm: varchar('algorithm', { length: 20 }).notNull().default("argon2id"),
    creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
    updateDate: timestamp('update_date', { withTimezone: true }).defaultNow().notNull(),
});

export type DevCredentialRow = typeof developerCredentials .$inferSelect;
export type NewDevCredentialRow = typeof developerCredentials .$inferInsert;


const credSchema = createSelectSchema(developerCredentials , {
    creationDate: timestampOverride,
    updateDate: timestampOverride,
});
export class DevCredential extends createZodDto(credSchema) {}