import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';

export const environment = pgTable('environment', {
    idEnvironment: uuid('id_environment').defaultRandom().primaryKey(),
    name: varchar('name', { length: 50 }).notNull(),
    img: varchar('name', { length: 500 }).notNull(),
});

export type EnvironmentRow = typeof environment.$inferSelect;


export const envSchema = createSelectSchema(environment);
export class Environment extends createZodDto(envSchema) {}
