import { ConflictException, ForbiddenException, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { RoleRow, roles } from './roles.schema';
import { ApplicationRow, applications } from '../applications/applications.schema';
import { CreateRoleDto } from './create-role.dto';
import { rolesUser } from './roles-user.schema';
import { ApplicationsService } from '../applications/applications.service';
import { TenantsService } from '../tenants/tenants.service';
import { TenantRow } from '../tenants/tenants.schema';

@Injectable()
export class RolesService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        private readonly tenantsService: TenantsService,
        private readonly appService: ApplicationsService
    ) {}

    async createRole(idApplication: string,idTenant: string,dto: CreateRoleDto,): Promise<RoleRow> {
        await this.assertOwnership(idApplication, idTenant);

        try {
            const [role] = await this.db
                .insert(roles)
                .values({ idApplication, ...dto })
                .returning();
            return role;
        }
        catch (err: any) {
            if (err.code === '23505') {
                throw new ConflictException('Role\'s name already taken in this application.');
            }
            throw new InternalServerErrorException('Unable to create application.');
        }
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

    async assignDevRole(idUser: string) {
        const adminTenant: TenantRow = await this.tenantsService.findAdminTenant();

        const apps: ApplicationRow[] = await this.appService.findAllByIdTenant(adminTenant.idTenant);
        const adminApp: ApplicationRow = apps[0]; 
        
        const roles: RoleRow[] = await this.findRolesByApplication(adminApp.idApplication, adminTenant.idTenant);
        const devRole: RoleRow = roles[1]; 

        await this.assignRole(adminApp.idApplication, adminTenant.idTenant, idUser, devRole.idRole)
    }

    // create roles-user in db
    async assignRole(idApplication: string, idTenant: string, idUser: string, idRole: string) {
        await this.assertOwnership(idApplication, idTenant);

        const [role] = await this.db
            .select()
            .from(roles)
            .where(and(eq(roles.idRole, idRole), eq(roles.idApplication, idApplication)));

        if (!role) {
            throw new NotFoundException("Role doesn\' exist in this application");
        }

        await this.db
            .insert(rolesUser)
            .values({ idUser, idRole })
            .onConflictDoNothing();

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
            .where(
                and(eq(rolesUser.idUser, idUser), eq(applications.clientId, clientId)),
            );

        return rows.map((r) => r.name);
    }
}