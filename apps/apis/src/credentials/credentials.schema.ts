import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';
import { users } from '../users/users.schema';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { timestampOverride } from '../utils/zod-overrides';

export const credentials = pgTable('credentials', {
    idCredential: uuid('id_credential').defaultRandom().primaryKey(),
    idUser: uuid('id_user').notNull().unique().references(() => users.idUser, { onDelete: 'cascade' }),
    passwordHash: varchar('password_hash', { length: 255 }).notNull().unique(),
    algorithm: varchar('algorithm', { length: 20 }).notNull().default("argon2id"),
    creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
    updateDate: timestamp('update_date', { withTimezone: true }).defaultNow().notNull(),
});

export type CredentialRow = typeof credentials.$inferSelect;
export type NewCredentialRow = typeof credentials.$inferInsert;


const credSchema = createSelectSchema(credentials, {
    creationDate: timestampOverride,
    updateDate: timestampOverride,
});
export class Credential extends createZodDto(credSchema) {}