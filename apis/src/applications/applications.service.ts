import { ForbiddenException, Inject, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { count, eq, and, inArray, SQL, ilike } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { NewApplicationRow, ApplicationRow, applications, ApplicationWithTypeRow } from '../applications/applications.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { CreateApplicationDto } from './dto/create-application.dto';
import { HydraAdminService } from '../hydra/hydra-admin.service';
import * as bcrypt from 'bcrypt';
import { AuthenticatedActor } from '../auth/decorator/current-actor.decorator';
import { LogsService } from '../logs/logs.service';
import { DevelopersTenantService } from '../tenant-developers/developers-tenant.service';
import { applicationTypes } from './type/application-type.schema';
import { HYDRA_DEVELOPER_SERVICE } from '../hydra/hydra.module';

export interface CreateApplicationResult {
    application: ApplicationRow;
    clientSecret: string;
}

@Injectable()
export class ApplicationsService {
    constructor(
        @Inject(DRIZZLE)
        private readonly db: DrizzleDB,
        
        @Inject(HYDRA_DEVELOPER_SERVICE)
        private readonly hydraService: HydraAdminService,
        
        private readonly logsService: LogsService,
        private readonly devTenantService: DevelopersTenantService,
    ) {}

    // Throw exception if the app doesn't belong to the actor's tenant
    // should return the entire app but wokrs for now
    async assertOwnedByActor(idApplication: string, actor: AuthenticatedActor): Promise<string> {
        const app = await this.findByIdForActor(idApplication, actor); // throw not found exception in case
        return app.idTenant;
    }


    // Checks if the app belongs exactly to a tenant
    // can happen if tenant is validated by Tenant Guard
    async assertBelongsToTenant(idApplication: string, idTenant: string): Promise<void> {
        const [app] = await this.db
            .select({ idApplication: applications.idApplication })
            .from(applications)
            .where(and(eq(applications.idApplication, idApplication), eq(applications.idTenant, idTenant)));
 
        if (!app) throw new ForbiddenException('Application does not belong to this tenant.');
    }
 

    async assertExistsAndActive(idApplication: string): Promise<void> {
        const [app] = await this.db.select().from(applications).where(eq(applications.idApplication, idApplication));
        // if (!app || app.isActive === false) throw new NotFoundException('Application not found or inactive.');
        if (!app) throw new NotFoundException('Application not found or inactive.');
    }
 

    async findTenantIdByHydraClientId(clientId: string): Promise<string> {
        const [app] = await this.db
            .select({ idTenant: applications.idTenant })
            .from(applications)
            .where(eq(applications.clientId, clientId));
 
        return app.idTenant;
    }


    async validateApp(clientId: string): Promise<ApplicationRow> {
        const app = await this.findByClientId(clientId);

        if (!app) {
            throw new NotFoundException('Unknown client_id');
        }

        return app;
    }


    async validateAppCredentials(clientId: string, clientSecret: string): Promise<ApplicationRow> {
        const app = await this.findByClientId(clientId);

        if (!app) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'SECURITY',
                description: 'OAuth client authentication failed: unknown client_id',
                entityType: 'applications'
            });
            throw new UnauthorizedException('Invalid Oauth credentials. This application doesn\'t exist.');
        }

        const isValid = await bcrypt.compare(clientSecret, app.clientSecret);
        if (!isValid) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'SECURITY',
                description: `OAuth client authentication failed: invalid secret for "${app.name}"`,
                entityType: 'applications',
                entityId: app.idApplication,
                idApplication: app.idApplication,
                idTenant: app.idTenant,
                // actorType: actor.type,
                // actorId: actor.id,
            });
            throw new UnauthorizedException('Invalid Oauth credentials. This application doesn\'t exist.');
        }
        
        // LOGS
        await this.logsService.record({
            status: 'SUCCESS',
            type: 'SYSTEM',
            description: `OAuth client authenticated: "${app.name}"`,
            entityType: 'applications',
            entityId: app.idApplication,
            idApplication: app.idApplication,
            idTenant: app.idTenant,
            // actorType: actor.type,
            // actorId: actor.id,
        });

        return app;
    }


    async create(
        dto: CreateApplicationDto,
        actor: AuthenticatedActor,
        hydra: HydraAdminService = this.hydraService,
        redirectUris: string[] = [process.env.HYDRA_DEVELOPER_REDIRECT_URI!]
    ): Promise<CreateApplicationResult> {
        const hydraClient = await hydra.createOAuthClient({
            clientName: dto.name,
            redirectUris: redirectUris,
        });
        
        const clientId = hydraClient.client_id!;
        const rawClientSecret = hydraClient.client_secret!;
        const hashedClientSecret = await bcrypt.hash(rawClientSecret, 10);

        try {
            const[application] = await this.db
                .insert(applications)
                .values({...dto as NewApplicationRow, clientId, clientSecret: hashedClientSecret})
                .returning();
                
            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Created application "${application.name}"`,
                entityType: 'applications',
                entityId: application.idApplication,
                idApplication: application.idApplication,
                idTenant: application.idTenant,
                actorType: actor.type,
                actorId: actor.id
            });
            return {
                application,
                clientSecret: rawClientSecret
            };
        } catch (err: any) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to create application "${dto.name}"`,
                entityType: 'applications',
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message, code: err.code },
            });
            throw err;
        }
    }


    // for admin
    async findAll(page = 1, limit = 20): Promise<PaginatedResult<ApplicationRow>> {
        const safeLimit = Math.min(limit, 100);
        const offset = (page - 1) * safeLimit;

        const [items, totalResult] = await Promise.all([
            this.db.select().from(applications).limit(safeLimit).offset(offset),
            this.db.select({ total: count() }).from(applications),
        ]);

        const total = Number(totalResult[0]?.total ?? 0);

        return {
            items,
            meta: {
                page,
                limit: safeLimit,
                total,
                totalPages: Math.ceil(total / safeLimit),
            },
        };
    }


    async findAllByIdTenant(idTenant: string, filters?: { search?: string; idApplicationType?: string }): Promise<ApplicationWithTypeRow[]> {
        const conditions: SQL[] = [eq(applications.idTenant, idTenant)];

        const term = filters?.search?.trim();
        if (term) {
            conditions.push(ilike(applications.name, `%${term.replace(/[\\%_]/g, '\\$&')}%`));
        }

        if (filters?.idApplicationType) {
            conditions.push(eq(applications.idApplicationType, filters.idApplicationType));
        }

        const result = await this.db
            .select({
                idApplication: applications.idApplication,
                name: applications.name,
                clientId: applications.clientId,
                clientSecret: applications.clientSecret,
                description: applications.description,
                domain: applications.domain,
                logo: applications.logo,
                redirectUris: applications.redirectUris,
                isUsingMfa: applications.isUsingMfa,
                isUsingPasswordLess: applications.isUsingPasswordLess,
                isUsingSocialConnection: applications.isUsingSocialConnection,
                idTenant: applications.idTenant,
                idApplicationType: applications.idApplicationType,
                creationDate: applications.creationDate,
                updateDate: applications.updateDate,
                applicationType: {
                    idApplicationType: applicationTypes.idApplicationType,
                    name: applicationTypes.name,
                    description: applicationTypes.description,
                    img: applicationTypes.img,
                },
            })
            .from(applications)
            .innerJoin(applicationTypes, eq(applicationTypes.idApplicationType, applications.idApplicationType))
            .where(and(...conditions));

        return result;
    }


    async findByClientId(clientId: string): Promise<ApplicationRow> {
        const [application] = await this.db
            .select()
            .from(applications)
            .where(eq(applications.clientId, clientId));

        if (!application) {
            throw new NotFoundException(`Application with client ID: \'${clientId}\' not found.`);
        }
        return application;
    }


    async findByIdForActor(idApp: string, actor: AuthenticatedActor): Promise<ApplicationRow> {
        const [app] = await this.db.select().from(applications).where(eq(applications.idApplication, idApp));
        if (!app) throw new NotFoundException('Application not found.');
 
        const tenantIds = await this.getActorTenantIds(actor);
        if (!tenantIds.includes(app.idTenant)) {
            throw new NotFoundException('Application not found.');
        }
        return app;
    }
    
    async findById(idApp: string): Promise<ApplicationRow> {
        const [app] = await this.db.select().from(applications).where(eq(applications.idApplication, idApp));
        if (!app) throw new NotFoundException('Application not found.');
        return app;
    }
    
    

    private async getActorTenantIds(actor: AuthenticatedActor): Promise<string[]> {
        if (actor.type !== 'developer') {
            throw new ForbiddenException('Only developers can access tenant-scoped applications.');
        }
        return this.devTenantService.findTenantIdsByDeveloper(actor.id);
    }


    async updateForActor(idApplication: string, dto: any, actor: AuthenticatedActor) {
        const tenantIds = await this.getActorTenantIds(actor);
        const [updated] = await this.db
            .update(applications)
            .set({ ...dto, updateDate: new Date() })
            .where(and(eq(applications.idApplication, idApplication), inArray(applications.idTenant, tenantIds)))
            .returning();
 
        if (!updated) throw new NotFoundException('Application not found.');
        return updated;
    }

 
    async deleteForActor(idApplication: string, actor: AuthenticatedActor): Promise<void> {
        const tenantIds = await this.getActorTenantIds(actor);
        const result = await this.db
            .delete(applications)
            .where(and(eq(applications.idApplication, idApplication), inArray(applications.idTenant, tenantIds)))
            .returning({ idApplication: applications.idApplication });
 
        if (result.length === 0) throw new NotFoundException('Application not found.');
    }
}
