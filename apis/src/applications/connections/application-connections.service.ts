import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../../database/database.module';
import { LogsService } from '../../logs/logs.service';
import { applicationConnections, ApplicationConnectionRow, NewApplicationConnectionRow, ApplicationConnectionWithProviderRow } from './application-connections.schema';
import { AuthenticatedActor } from '../../auth/decorator/current-actor.decorator';
import { externalProviders } from '../../database/schemas';
import { CreateApplicationConnectionDto } from './dto/create-application-connections.dto';


@Injectable()
export class ApplicationConnectionsService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        private readonly logsService: LogsService,
    ) {}

    async findAllByIdApplication(idApplication: string): Promise<ApplicationConnectionWithProviderRow[]> {
        const result = await this.db
            .select({
                idExternalProviders: applicationConnections.idExternalProviders,
                idApplication: applicationConnections.idApplication,
                externalProvider: {
                    idExternalProviders: externalProviders.idExternalProviders,
                    name: externalProviders.name,
                    description: externalProviders.description,
                },
            })
            .from(applicationConnections)
            .innerJoin(externalProviders, eq(externalProviders.idExternalProviders, applicationConnections.idExternalProviders))
            .where(eq(applicationConnections.idApplication, idApplication));

        return result;
    }

    async create(dto: CreateApplicationConnectionDto, idTenant: string, actor: AuthenticatedActor): Promise<ApplicationConnectionRow> {
        try {
            const [created] = await this.db
                .insert(applicationConnections)
                .values(dto as NewApplicationConnectionRow)
                .returning();

            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Turn on external provider '${dto.idExternalProviders}' for application "${dto.idApplication}"`,
                entityType: 'application_connections',
                entityId: `${dto.idApplication}:${dto.idExternalProviders}`,
                idTenant,
                idApplication: dto.idApplication,
                actorType: actor.type,
                actorId: actor.id
            });

            return created;
        } catch (err: any) {
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to turn on external provider '${dto.idExternalProviders}' for application "${dto.idApplication}"`,
                entityType: 'application_connections',
                entityId: `${dto.idApplication}:${dto.idExternalProviders}`,
                idTenant,
                idApplication: dto.idApplication,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message, code: err.code },
            });
            throw err;
        }
    }

    async delete(idApplication: string, idExternalProviders: string, idTenant: string, actor: AuthenticatedActor): Promise<void> {
        try {
            await this.db
                .delete(applicationConnections)
                .where(and(eq(applicationConnections.idApplication, idApplication), eq(applicationConnections.idExternalProviders, idExternalProviders)));

            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Turn off external provider '${idExternalProviders}' for application "${idApplication}"`,
                entityType: 'application_connections',
                entityId: `${idApplication}:${idExternalProviders}`,
                idApplication: idApplication,
                idTenant,
                actorType: actor.type,
                actorId: actor.id
            });
        } catch (err: any) {
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to turn off external provider '${idExternalProviders}' for application "${idApplication}"`,
                entityType: 'application_connections',
                entityId: `${idApplication}:${idExternalProviders}`,
                idApplication: idApplication,
                idTenant,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message, code: err.code },
            });
            throw err;
        }
    }
}
