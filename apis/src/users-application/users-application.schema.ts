import { pgTable, uuid, timestamp, primaryKey } from 'drizzle-orm/pg-core';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';
import { timestampOverride } from '../utils/zod-overrides';
import { users } from '../users/users.schema';
import { applications } from '../applications/applications.schema';

export const usersApplication = pgTable('users_application', {
        idUser: uuid('id_user').notNull().references(() => users.idUser, { onDelete: 'cascade' }),
        idApplication: uuid('id_application').notNull().references(() => applications.idApplication, { onDelete: 'cascade' }),
        creationDate: timestamp('creation_date', { withTimezone: true }).defaultNow().notNull(),
    },
    (table) => ({
        pk: primaryKey({ columns: [table.idUser, table.idApplication] }),
    }),
);

export type UserApplicationRow = typeof usersApplication.$inferSelect;
export type NewUserApplicationRow = typeof usersApplication.$inferInsert;

const userApplicationSchema = createSelectSchema(usersApplication, {
    creationDate: timestampOverride,
});
export class UserApplication extends createZodDto(userApplicationSchema) {}