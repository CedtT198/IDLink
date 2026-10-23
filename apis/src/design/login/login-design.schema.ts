import { pgTable, uuid, jsonb, timestamp, unique } from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { tenants } from '../../tenants/tenants.schema';
import { timestampOverride } from '../../utils/zod-overrides';
import z from 'zod';

export const loginDesigns = pgTable('login_designs', {
    idLoginDesign: uuid('id_login_design').defaultRandom().primaryKey(),
    idTenant: uuid('id_tenant').notNull().references(() => tenants.idTenant, { onDelete: 'cascade' }),
    colors: jsonb('colors').notNull(),
    fonts: jsonb('fonts').notNull(),
    borders: jsonb('borders').notNull(),
    updateDate: timestamp('update_date', { withTimezone: true }).defaultNow().notNull(),
},(table) => ({
        tenantUnique: unique('login_designs_tenant_unique').on(table.idTenant),
    }),
)

export type LoginDesignRow = typeof loginDesigns.$inferSelect;
export type NewLoginDesignRow = typeof loginDesigns.$inferInsert;

const loginDesignSchema = createSelectSchema(loginDesigns, {
    updateDate: timestampOverride,
    colors: z.object({}).catchall(z.any()).nullable(),
    fonts: z.object({}).catchall(z.any()).nullable(),
    borders: z.object({}).catchall(z.any()).nullable(),
});
export class LoginDesign extends createZodDto(loginDesignSchema) {}