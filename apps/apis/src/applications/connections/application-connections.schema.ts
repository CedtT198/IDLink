import { boolean, pgTable, primaryKey, uuid, varchar } from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { externalProviders } from '../../connections/provider/external-providers.schema';
import { applications } from '../applications.schema';

export const applicationConnections = pgTable('application_connections', {
    idExternalProviders: uuid('id_external_providers').notNull().references(() => externalProviders.idExternalProviders, { onDelete: 'cascade' }),
    idApplication: uuid('id_application').notNull().references(() => applications.idApplication, { onDelete: 'cascade' }),
    isUsed: boolean('is_used').notNull().default(false),
}, (table) => ({
    pk: primaryKey({ columns: [table.idExternalProviders, table.idApplication] }),
}),);

export type ApplicationConnectionRow = typeof applicationConnections.$inferSelect;
export type NewApplicationConnectionRow = typeof applicationConnections.$inferInsert;

const appConnSchema = createSelectSchema(applicationConnections);
export class ApplicationConnection extends createZodDto(appConnSchema) {}