import { ConflictException, ForbiddenException, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { CreateApplicationRoleDto } from './create-application-role.dto';
import { applicationRoles } from './application-roles.schema';
import { applications } from '../applications/applications.schema';
import { applicationRolesUser } from './application-roles-user.schema';

@Injectable()
export class ApplicationRolesService {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB) {}

  async createRole(idApplication: string,idTenant: string,dto: CreateApplicationRoleDto,) {
    await this.assertOwnership(idApplication, idTenant);

    try {
      const [role] = await this.db
        .insert(applicationRoles)
        .values({ idApplication, ...dto })
        .returning();
      return role;
    } catch (err: any) {
      if (err.code === '23505') {
        throw new ConflictException('Role\'s name already taken in this application.');
      }
      throw new InternalServerErrorException('Unable to create application.');
    }
  }

  /**
   * Vérifie que l'application appartient bien au tenant de l'appelant —
   * sans ça, un développeur pourrait créer des rôles sur l'app de quelqu'un
   * d'autre juste en devinant son idApplication.
   */
  private async assertOwnership(idApplication: string, idTenant: string) {
    const [app] = await this.db
      .select({ idTenant: applications.idTenant })
      .from(applications)
      .where(eq(applications.idApplication, idApplication));

    if (!app) {
      throw new NotFoundException('Cannot find application.');
    }
    if (app.idTenant !== idTenant) {
      // application not in your tenant
      throw new ForbiddenException("Cannot find application.");
    }
  }

  async findRolesByApplication(idApplication: string, idTenant: string) {
    await this.assertOwnership(idApplication, idTenant);

    return this.db
      .select()
      .from(applicationRoles)
      .where(eq(applicationRoles.idApplication, idApplication));
  }

  async assignRole(idApplication: string,idTenant: string,idUser: string,idApplicationRole: string) {
    await this.assertOwnership(idApplication, idTenant);

    const [role] = await this.db
      .select()
      .from(applicationRoles)
      .where(
        and(eq(applicationRoles.idApplicationRole, idApplicationRole), eq(applicationRoles.idApplication, idApplication)));

    if (!role) {
      throw new NotFoundException("Role doesn\' exist in this a.pplication");
    }

    await this.db
      .insert(applicationRolesUser)
      .values({ idUser, idApplicationRole })
      .onConflictDoNothing();

    return { message: 'Role set successfuly' };
  }

  /**
   * Appelé par ConsentController au moment de l'émission du token : renvoie
   * les noms des rôles applicatifs qu'a cet utilisateur, pour CETTE
   * application précise (identifiée par son client_id OAuth2).
   */
  async getRolesForUser(idUser: string, clientId: string): Promise<string[]> {
    const rows = await this.db
      .select({ name: applicationRoles.name })
      .from(applicationRolesUser)
      .innerJoin(
        applicationRoles,
        eq(applicationRoles.idApplicationRole, applicationRolesUser.idApplicationRole),
      )
      .innerJoin(applications, eq(applications.idApplication, applicationRoles.idApplication))
      .where(
        and(eq(applicationRolesUser.idUser, idUser), eq(applications.clientId, clientId)),
      );

    return rows.map((r) => r.name);
  }
}