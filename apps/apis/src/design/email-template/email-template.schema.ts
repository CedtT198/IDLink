import { pgTable, uuid, jsonb, timestamp, unique } from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { tenants } from '../../tenants/tenants.schema';
import { timestampOverride } from '../../utils/zod-overrides';
import z from 'zod';

export const emailTemplates = pgTable('email_template', {
    idEmailTemplate: uuid('id_email_template').defaultRandom().primaryKey(),
    idTenant: uuid('id_tenant').notNull().references(() => tenants.idTenant, { onDelete: 'cascade' }),
    colors: jsonb('colors').notNull(),
    fonts: jsonb('fonts').notNull(),
    borders: jsonb('borders').notNull(),
    updateDate: timestamp('update_date', { withTimezone: true }).defaultNow().notNull(),
})

export type EmailTemplateRow = typeof emailTemplates.$inferSelect;
export type NewEmailTemplateRow = typeof emailTemplates.$inferInsert;

const emailTemplateSchema = createSelectSchema(emailTemplates, {
    updateDate: timestampOverride,
    colors: z.object({}).catchall(z.any()).nullable(),
    fonts: z.object({}).catchall(z.any()).nullable(),
    borders: z.object({}).catchall(z.any()).nullable(),
});
export class EmailTemplate extends createZodDto(emailTemplateSchema) {}