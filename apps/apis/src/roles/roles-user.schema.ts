import { pgTable, uuid, primaryKey } from 'drizzle-orm/pg-core';
import { users } from '../users/users.schema';
import { roles } from './roles.schema';

export const rolesUser = pgTable("roles_user", {
        idUser: uuid('id_user').notNull().references(() => users.idUser, { onDelete: 'cascade' }),
        idRole: uuid('id_role').notNull().references(() => roles.idRole, { onDelete: 'cascade' }),
    }, (table) => ({pk: primaryKey({ columns: [table.idUser, table.idRole] }),}));