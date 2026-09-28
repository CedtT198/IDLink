import { relations } from 'drizzle-orm';
import { pgTable, uuid, varchar } from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { applicationConnections } from '../../database/schemas';

export const externalProviders = pgTable('external_providers', {
    idExternalProviders: uuid('id_external_providers').defaultRandom().primaryKey(),
    name: varchar('name', { length: 50 }).notNull(),
    description: varchar('description', { length: 500 }).notNull()
});

export type ExternalProvidersRow = typeof externalProviders.$inferSelect;
export type NewExternalProvidersRow = typeof externalProviders.$inferInsert;


export const externalProvSchema = createSelectSchema(externalProviders);
export class ExternalProvider extends createZodDto(externalProvSchema) {}


export const externalProvidersRelations = relations(externalProviders, ({ many }) => ({
    applicationConnections: many(applicationConnections),
}));