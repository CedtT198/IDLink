import { pgTable, uuid, varchar, timestamp, jsonb, unique } from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { timestampOverride } from '../../utils/zod-overrides';
import { developers } from '../../database/schemas';

export const developersConnection = pgTable('developers_connection', {
    idConnection: uuid('id_connection').defaultRandom().primaryKey(),
    idDeveloper: uuid('id_developer').notNull().references(() => developers.idDeveloper, { onDelete: 'cascade' }),
    provider: varchar('provider', { length: 50 }).notNull(),
    providerId: varchar('provider_id', { length: 255 }).notNull(),
    emailAtProvider: varchar('email_at_provider', { length: 255 }),
    rawProfile: jsonb('raw_profile'), 
    creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
    lastUsedAt: timestamp('last_used_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => ({
    uniqueProviderIdentity: unique('developers_connection_id_developer_provider_unique').on(table.idDeveloper, table.provider),
    uniqueProviderAccount: unique('developers_connection_provider_provider_id_unique').on(table.provider, table.providerId),
}));

export type DevConnectionRow = typeof developersConnection.$inferSelect;
export type NewDevConnectionRow = typeof developersConnection.$inferInsert;


const devConnSchema = createSelectSchema(developersConnection, {
    creationDate: timestampOverride,
    lastUsedAt: timestampOverride,
});
export class DevConnection extends createZodDto(devConnSchema) {}