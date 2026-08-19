import { pgTable, uuid, primaryKey } from 'drizzle-orm/pg-core';
import { users } from '../users/users.schema';
import { systemRoles } from './system-roles.schema';

export const systemRolesUser = pgTable("system_roles_user", {
    idUser: uuid('id_user').notNull().references(() => users.idUser, { onDelete: 'cascade' }),
    idSystemRole: uuid('id_application_role').notNull().references(() => systemRoles.idSystemRole, { onDelete: 'cascade' }),
  }, (table) => ({
    pk: primaryKey({ columns: [table.idUser, table.idSystemRole] }),
  }));