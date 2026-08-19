import { pgTable, uuid, primaryKey } from 'drizzle-orm/pg-core';
import { applicationRoles } from './application-roles.schema';
import { users } from '../users/users.schema';

export const applicationRolesUser = pgTable("application_roles_user", {
    idUser: uuid('id_user').notNull().references(() => users.idUser, { onDelete: 'cascade' }),
    idApplicationRole: uuid('id_application_role').notNull().references(() => applicationRoles.idApplicationRole, { onDelete: 'cascade' }),
  }, (table) => ({
    pk: primaryKey({ columns: [table.idUser, table.idApplicationRole] }),
  }));