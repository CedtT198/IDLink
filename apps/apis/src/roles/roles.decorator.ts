import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

/**
 * Marque une route comme nécessitant l'un des rôles listés (logique OU :
 * un seul rôle correspondant suffit à autoriser l'accès).
 *
 * Usage : @Roles('admin') ou @Roles('admin', 'owner')
 */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);