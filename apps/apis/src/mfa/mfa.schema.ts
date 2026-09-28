import { pgTable, uuid, varchar } from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';

export const mfa = pgTable('mfa', {
    idMfa: uuid('id_mfa').defaultRandom().primaryKey(),
    name: varchar('name', { length: 50 }).notNull().unique(),
    description: varchar('description', { length: 500 }),
    img: varchar('name', { length: 500 }).notNull(),
});

export type MfaRow = typeof mfa.$inferSelect;
export type NewMfaRow = typeof mfa.$inferInsert;

const mfaSchema = createSelectSchema(mfa);
export class Mfa extends createZodDto(mfaSchema) {}