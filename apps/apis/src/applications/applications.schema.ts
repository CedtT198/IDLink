import { pgTable, uuid, varchar, timestamp, boolean, text } from 'drizzle-orm/pg-core';
import { tenants } from '../tenants/tenants.schema';
import { ApplicationTypeRow, applicationTypes, appTypeSchema } from './type/application-type.schema';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { timestampOverride } from '../utils/zod-overrides';
import { relations } from 'drizzle-orm';

export const applications = pgTable('applications', {
    idApplication: uuid('id_application').defaultRandom().primaryKey(),
    name: varchar('name', { length: 50 }).notNull(),
    clientId: varchar('client_id', { length: 50 }).notNull(),
    clientSecret: varchar('client_secret', { length: 500 }).notNull(),
    description: varchar('description', { length: 500 }),
    domain: varchar('domain', { length: 100 }).notNull(),
    logo: varchar('logo', { length: 500 }),
    redirectUris: text('redirect_uris').array().notNull(),
    isUsingMfa: boolean('is_using_mfa').notNull().default(false),
    isUsingPasswordLess: boolean('is_using_password_less').notNull().default(false),
    isUsingSocialConnection: boolean('is_using_social_connection').notNull().default(false),
    idTenant: uuid('id_tenant').notNull().references(() => tenants.idTenant, { onDelete: 'cascade' }),
    idApplicationType: uuid('id_application_type').notNull().references(() => applicationTypes.idApplicationType, { onDelete: 'restrict' }),
    creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
    updateDate: timestamp('update_date', { withTimezone: true }).defaultNow().notNull(),
});

export type ApplicationRow = typeof applications.$inferSelect;
export type NewApplicationRow = typeof applications.$inferInsert;


const appSchema = createSelectSchema(applications, {
    creationDate: timestampOverride,
    updateDate: timestampOverride,
});
export class Application extends createZodDto(appSchema) {}




export const applicationsRelations = relations(applications, ({ one }) => ({
    applicationType: one(applicationTypes, {
        fields: [applications.idApplicationType],
        references: [applicationTypes.idApplicationType],
    }),
}));



export type ApplicationWithTypeRow = ApplicationRow & { applicationType: ApplicationTypeRow };

const applicationWithTypeSchema = appSchema.extend({
    applicationType: appTypeSchema,
});
export class ApplicationWithType extends createZodDto(applicationWithTypeSchema) {}