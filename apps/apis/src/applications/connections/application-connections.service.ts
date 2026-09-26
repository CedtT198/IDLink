import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../../database/database.module';
import { LogsService } from '../../logs/logs.service';
import { applicationConnections, ApplicationConnectionRow, NewApplicationConnectionRow } from './application-connections.schema';
import { AuthenticatedActor } from '../../auth/decorator/current-actor.decorator';

export interface CreateApplicationConnectionDto {
    idApplication: string;
    idExternalProviders: string;
    isUsed?: boolean;
}

export interface UpdateApplicationConnectionDto {
    isUsed?: boolean;
}

@Injectable()
export class ApplicationConnectionsService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        private readonly logsService: LogsService,
    ) {}

    async findAllByIdApplication(idApplication: string): Promise<ApplicationConnectionRow[]> {
        return await this.db
            .select()
            .from(applicationConnections)
            .where(eq(applicationConnections.idApplication, idApplication));
    }

    async create(dto: CreateApplicationConnectionDto, actor: AuthenticatedActor): Promise<ApplicationConnectionRow> {
        try {
            const [created] = await this.db
                .insert(applicationConnections)
                .values(dto as NewApplicationConnectionRow)
                .returning();

            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Created application connection for application "${dto.idApplication}" and external provider "${dto.idExternalProviders}"`,
                entityType: 'application_connections',
                entityId: `${dto.idApplication}:${dto.idExternalProviders}`,
                idApplication: dto.idApplication,
                actorType: actor.type,
                actorId: actor.id
            });

            return created;
        } catch (err: any) {
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to create application connection for application "${dto.idApplication}" and external provider "${dto.idExternalProviders}"`,
                entityType: 'application_connections',
                entityId: `${dto.idApplication}:${dto.idExternalProviders}`,
                idApplication: dto.idApplication,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message, code: err.code },
            });
            throw err;
        }
    }

    async update(idApplication: string, idExternalProviders: string, dto: UpdateApplicationConnectionDto, actor: AuthenticatedActor
    ): Promise<ApplicationConnectionRow> {
        try {
            const [updated] = await this.db
                .update(applicationConnections)
                .set({ ...dto })
                .where(and(
                    eq(applicationConnections.idApplication, idApplication),
                    eq(applicationConnections.idExternalProviders, idExternalProviders),
                ))
                .returning();

            if (!updated) {
                throw new NotFoundException(`Application connection not found for application ${idApplication} and provider ${idExternalProviders}.`);
            }

            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Updated application connection for application "${idApplication}" and external provider "${idExternalProviders}"`,
                entityType: 'application_connections',
                entityId: `${idApplication}:${idExternalProviders}`,
                idApplication: idApplication,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { changes: dto },
            });

            return updated;
        } catch (err: any) {
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to update application connection for application "${idApplication}" and external provider "${idExternalProviders}"`,
                entityType: 'application_connections',
                entityId: `${idApplication}:${idExternalProviders}`,
                idApplication: idApplication,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message, code: err.code, changes: dto },
            });
            throw err;
        }
    }
}
