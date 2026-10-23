import { boolean, pgTable, primaryKey, uuid, varchar } from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { externalProviders, ExternalProvidersRow, externalProvSchema } from '../../connections/provider/external-providers.schema';
import { applications } from '../applications.schema';
import { relations } from 'drizzle-orm';

export const applicationConnections = pgTable('application_connections', {
    idExternalProviders: uuid('id_external_providers').notNull().references(() => externalProviders.idExternalProviders, { onDelete: 'cascade' }),
    idApplication: uuid('id_application').notNull().references(() => applications.idApplication, { onDelete: 'cascade' }),
}, (table) => ({
    pk: primaryKey({ columns: [table.idExternalProviders, table.idApplication] }),
}),);

export type ApplicationConnectionRow = typeof applicationConnections.$inferSelect;
export type NewApplicationConnectionRow = typeof applicationConnections.$inferInsert;

const appConnSchema = createSelectSchema(applicationConnections);
export class ApplicationConnection extends createZodDto(appConnSchema) {}


export const applicationConnectionsRelations = relations(applicationConnections, ({ one }) => ({
    externalProvider: one(externalProviders, {
        fields: [applicationConnections.idExternalProviders],
        references: [externalProviders.idExternalProviders],
    }),
}));

export type ApplicationConnectionWithProviderRow = ApplicationConnectionRow & { externalProvider: ExternalProvidersRow };

const applicationConnectionWithProviderSchema = appConnSchema.extend({
    externalProvider: externalProvSchema,
});
export class ApplicationConnectionWithProvider extends createZodDto(applicationConnectionWithProviderSchema) {}