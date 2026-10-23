import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';
import { users } from '../users/users.schema';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { timestampOverride } from '../utils/zod-overrides';

export const userCredentials = pgTable('user_credentials', {
    idCredential: uuid('id_credential').defaultRandom().primaryKey(),
    idUser: uuid('id_user').notNull().unique().references(() => users.idUser, { onDelete: 'cascade' }),
    passwordHash: varchar('password_hash', { length: 255 }).notNull().unique(),
    algorithm: varchar('algorithm', { length: 20 }).notNull().default("argon2id"),
    creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
    updateDate: timestamp('update_date', { withTimezone: true }).defaultNow().notNull(),
});

export type UserCredentialRow = typeof userCredentials.$inferSelect;
export type NewUserCredentialRow = typeof userCredentials.$inferInsert;


const credSchema = createSelectSchema(userCredentials, {
    creationDate: timestampOverride,
    updateDate: timestampOverride,
});
export class UserCredential extends createZodDto(credSchema) {}