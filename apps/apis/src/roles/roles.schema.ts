import { pgTable, uuid, varchar } from 'drizzle-orm/pg-core';
import { applications } from '../applications/applications.schema';
import { createSelectSchema } from 'drizzle-zod';
import { createZodDto } from 'nestjs-zod';

export const roles = pgTable('roles', {
    idRole: uuid('id_role').defaultRandom().primaryKey(),
    idApplication: uuid('id_application').notNull().references(() => applications.idApplication, { onDelete: 'cascade' }),
    name: varchar('name', { length: 50 }).notNull(),
    description: varchar('description', { length: 500 })
});

export type RoleRow = typeof roles.$inferSelect;
export type NewRoleRow = typeof roles.$inferInsert;


const roleSchema = createSelectSchema(roles);
export class Role extends createZodDto(roleSchema) {}