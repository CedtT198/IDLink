import { pgTable, uuid, varchar } from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';

export const applicationTypes = pgTable('application_type', {
    idApplicationType: uuid('id_application_type').defaultRandom().primaryKey(),
    name: varchar('name', { length: 50 }).notNull(),
    description: varchar('description', { length: 500 })
});

export type ApplicationTypeRow = typeof applicationTypes.$inferSelect;


const appTypeSchema = createSelectSchema(applicationTypes);
export class ApplicationType extends createZodDto(appTypeSchema) {}