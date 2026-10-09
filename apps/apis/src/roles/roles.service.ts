import { ConflictException, ForbiddenException, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { and, eq, SQL, ilike, or } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { RoleRow, roles } from './roles.schema';
import { ApplicationRow, applications } from '../applications/applications.schema';
import { CreateRoleDto } from './dto/create-role.dto';
import { rolesUser } from './roles-user.schema';
import { ApplicationsService } from '../applications/applications.service';
import { TenantRow, tenants } from '../tenants/tenants.schema';
import { LogsService } from '../logs/logs.service';
import { AuthenticatedActor } from '../auth/decorator/current-actor.decorator';
import { DevelopersTenantService } from '../tenant-developers/developers-tenant.service';

@Injectable()
export class RolesService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        private readonly appService: ApplicationsService,
        private readonly logsService: LogsService,
        private readonly devTenantService: DevelopersTenantService,
    ) {}

    async findUserRolesInTenant(idUser: string, idTenant: string): Promise<RoleRow[]> {
        return this.db
            .select({
                idRole: roles.idRole,
                name: roles.name,
                idApplication: roles.idApplication,
                description: roles.description
            })
            .from(rolesUser)
            .innerJoin(roles, eq(roles.idRole, rolesUser.idRole))
            .innerJoin(applications, eq(applications.idApplication, roles.idApplication))
            .where(and(eq(rolesUser.idUser, idUser), eq(applications.idTenant, idTenant)));
    }


    async createRole(idApp: string, dto: CreateRoleDto, actor: AuthenticatedActor): Promise<RoleRow> {
        await this.assertOwnership(idApp, dto.idTenant);

        try {
            const [role] = await this.db
                .insert(roles)
                .values({ idApplication: idApp, name: dto.name, description: dto.description })
                .returning();

            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Create role "${role.name}"`,
                entityType: 'roles',
                actorType: actor.type,
                actorId: actor.id,
                entityId: role.idRole,
                idApplication: idApp,
                idTenant: dto.idTenant,
            });
            return role;
        }
        catch (err: any) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to create role "${dto.name}"`,
                entityType: 'roles',
                actorType: actor.type,
                actorId: actor.id,
                idApplication: idApp,
                idTenant: dto.idTenant,
                metadata: { error: err.message, code: err.code },
            });

            if (err.code === '23505') {
                throw new ConflictException('Role\'s name already taken in this application.');
            }
            throw new InternalServerErrorException('Unable to create application.');
        }
    }

    async findAllRolesInTenant(idTenant?: string, search?: string): Promise<RoleRow[]> {
        const conditions: SQL[] = [];

        if (idTenant) {
            conditions.push(eq(tenants.idTenant, idTenant));
        }

        const term = search?.trim();
        if (term) {
            const pattern = `%${term.replace(/[\\%_]/g, '\\$&')}%`;
            conditions.push(or(ilike(roles.name, pattern))!);
        }

        return this.db
            .select({
                idRole: roles.idRole,
                idApplication: roles.idApplication,
                name: roles.name,
                description: roles.description,
            })
            .from(roles)
            .innerJoin(applications, eq(roles.idApplication, applications.idApplication))
            .innerJoin(tenants, eq(tenants.idTenant, applications.idTenant))
            .where(and(...conditions));
    }

    // check if the application is really from this tenant
    private async assertOwnership(idApplication: string, idTenant: string) {
        const [app] = await this.db
            .select({ idTenant: applications.idTenant })
            .from(applications)
            .where(eq(applications.idApplication, idApplication));

        if (!app) {
            throw new NotFoundException('Cannot find application.');
        }
        if (app.idTenant !== idTenant) {
            throw new ForbiddenException("Cannot find application.");
        }
    }

    async findRolesByApplication(idApplication: string, idTenant: string): Promise<RoleRow[]> {
        await this.assertOwnership(idApplication, idTenant);

        return this.db
            .select()
            .from(roles)
            .where(eq(roles.idApplication, idApplication));
    }

    // async assignDevRole(idUser: string) {
    //     const adminTenant: TenantRow = await this.tenantsService.findAdminTenant();

    //     const apps: ApplicationRow[] = await this.appService.findAllByIdTenant(adminTenant.idTenant);
    //     const adminApp: ApplicationRow = apps[0]; 
        
    //     const roles: RoleRow[] = await this.findRolesByApplication(adminApp.idApplication, adminTenant.idTenant);
    //     const devRole: RoleRow = roles[1]; 

    //     await this.assignRole(adminApp.idApplication, adminTenant.idTenant, idUser, devRole.idRole)
    // }

    // create roles-user in db
    async assignRole(idApplication: string, idTenant: string, idUser: string, idRole: string, actor: AuthenticatedActor) {
        await this.assertOwnership(idApplication, idTenant);

        const [role] = await this.db
            .select()
            .from(roles)
            .where(and(eq(roles.idRole, idRole), eq(roles.idApplication, idApplication)));

        if (!role) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Attempted to assign non-existent role`,
                entityType: 'roles_user',
                idUser: idUser,
                actorType: actor.type,
                actorId: actor.id,
                idApplication: idApplication,
                idTenant: idTenant,
                metadata: { attemptedRoleId: idRole },
            });
            throw new NotFoundException("Role doesn\' exist in this application");
        }

        await this.db
            .insert(rolesUser)
            .values({ idUser, idRole })
            .onConflictDoNothing();

        // LOGS
        await this.logsService.record({
            status: 'SUCCESS',
            type: 'API_OPERATION',
            description: `Assigned role "${role.name}" to user`,
            entityType: 'roles_user',
            actorType: actor.type,
            actorId: actor.id,
            idUser: idUser,
            idApplication: idApplication,
            idTenant: idTenant,
        });

        return { message: 'Role set successfuly.' };
    }

    /**
     * Appelé par ConsentController au moment de l'émission du token : renvoie
     * les noms des rôles applicatifs qu'a cet utilisateur, pour CETTE
     * application précise (identifiée par son client_id OAuth2).
     */
    async getRolesForUser(idUser: string, clientId: string): Promise<string[]> {
        const rows = await this.db
            .select({ name: roles.name })
            .from(rolesUser)
            .innerJoin(
                roles,
                eq(roles.idRole, rolesUser.idRole),
            )
            .innerJoin(applications, eq(applications.idApplication, roles.idApplication))
            .where(and(eq(rolesUser.idUser, idUser), eq(applications.clientId, clientId)),);

        return rows.map((r) => r.name);
    }

    
    async delete(idRole: string, idApplication: string): Promise<void> {
        const result = await this.db
            .delete(roles)
            .where(and(eq(roles.idRole, idRole), eq(roles.idApplication, idApplication)))
            .returning({ idRole: roles.idRole });
    
        if (result.length === 0) {
            throw new NotFoundException('Role not found.');
        }
    }
}