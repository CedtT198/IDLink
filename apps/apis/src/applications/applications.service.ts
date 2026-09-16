import { Inject, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { count, eq } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { NewApplicationRow, ApplicationRow, applications } from '../applications/applications.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { HydraAdminService } from '../hydra/hydra-admin.service';
import * as bcrypt from 'bcrypt';
import { AuthenticatedActor } from '../auth/decorator/current-actor.decorator';
import { LogsService } from '../logs/logs.service';

export interface CreateApplicationResult {
    application: ApplicationRow;
    clientSecret: string;
}

@Injectable()
export class ApplicationsService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        private readonly hydraService: HydraAdminService,
        private readonly logsService: LogsService,
    ) {}

  // tsy azoko
  // isRedirectUriAllowed(app: { domain: string | null }, redirectUri: string): boolean {
  //   if (!app.domain) return false;
  //   try {
  //     const allowedOrigin = new URL(app.domain).origin;
  //     const requestedOrigin = new URL(redirectUri).origin;
  //     return allowedOrigin === requestedOrigin;
  //   } catch {
  //     return false; // URL malformée = refusé par défaut
  //   }
  // }

  // dont need anymore because of hydra
  // async verifyClientSecret(clientId: string, clientSecret: string,): Promise<Application> {
  //   const [app] = await this.db
  //     .select()
  //     .from(applications)
  //     .where(eq(applications.clientId, clientId));

  //   if (!app) {
  //     await hashPassword(clientSecret);
  //     throw new UnauthorizedException('Invalid client');
  //   }

  //   const isValid = await verifyPassword(app.clientSecret, clientSecret);
  //   if (!isValid) {
  //     throw new UnauthorizedException('Invalid client');
  //   }
  //   return app;
  // }

    async validateApp(clientId: string): Promise<ApplicationRow> {
        const app = await this.findByClientId(clientId);

        if (!app) {
            throw new NotFoundException('Unknown client_id');
        }

        return app;
    }

    async validateAppCredentials(clientId: string, clientSecret: string, actor: AuthenticatedActor): Promise<ApplicationRow> {
        const app = await this.findByClientId(clientId);

        if (!app) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'SYSTEM',
                description: 'OAuth client authentication failed: unknown client_id',
                entityType: 'applications',
                actorType: actor.type,
                actorId: actor.id,
            });
            throw new UnauthorizedException('Invalid Oauth credentials. This application doesn\'t exist.');
        }

        const isValid = await bcrypt.compare(clientSecret, app.clientSecret);
        if (!isValid) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'SYSTEM',
                description: `OAuth client authentication failed: invalid secret for "${app.name}"`,
                entityType: 'applications',
                entityId: app.idApplication,
                idApplication: app.idApplication,
                idTenant: app.idTenant,
                actorType: actor.type,
                actorId: actor.id,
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
            actorType: actor.type,
            actorId: actor.id,
        });

        return app;
    }

    async create(dto: CreateApplicationDto, actor: AuthenticatedActor): Promise<CreateApplicationResult> {
        const hydraClient = await this.hydraService.createOAuthClient({
            clientName: dto.name,
            redirectUris: dto.redirectUris,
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

    async findAllByIdTenant(idTenant: string): Promise<ApplicationRow[]> {
        const result = await this.db
            .select()
            .from(applications)
            .where(eq(applications.idTenant, idTenant));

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

    async findById(idApp: string): Promise<ApplicationRow> {
        const [application] = await this.db
            .select()
            .from(applications)
            .where(eq(applications.idApplication, idApp));

        // if (!application) {
        //     throw new NotFoundException(`Application ${idApp} not found.`);
        // }
        return application ?? null;
    }

    async update(idApplication: string, dto: UpdateApplicationDto, actor: AuthenticatedActor): Promise<ApplicationRow> {
        await this.findById(idApplication);
        
        try {
            const [updated] = await this.db
                .update(applications)
                .set({ ...dto, updateDate: new Date() })
                .where(eq(applications.idApplication, idApplication))
                .returning();

            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Updated application "${updated.name}"`,
                entityType: 'applications',
                entityId: updated.idApplication,
                idApplication: updated.idApplication,
                idTenant: updated.idTenant,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { changes: dto },
            });

            return updated;
        }
        catch (err: any) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to update application ${idApplication}`,
                entityType: 'applications',
                entityId: idApplication,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message },
            });
            throw err;
        }
    }
    
    async delete(idApplication: string, actor: AuthenticatedActor): Promise<void> {
        const app = await this.findById(idApplication);

        try {
            await this.db.delete(applications).where(eq(applications.idApplication, idApplication));

            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Deleted application "${app?.name ?? idApplication}"`,
                entityType: 'applications',
                entityId: idApplication,
                idTenant: app?.idTenant,
                actorType: actor.type,
                actorId: actor.id,
            });
        } catch (err: any) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to delete application ${idApplication}`,
                entityType: 'applications',
                entityId: idApplication,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message },
            });
            throw err;
        }
    }
}
