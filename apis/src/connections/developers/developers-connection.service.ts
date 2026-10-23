import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../../database/database.module';
import { RolesService } from '../../roles/roles.service';
import { LogsService } from '../../logs/logs.service';
import { AuthenticatedActor } from '../../auth/decorator/current-actor.decorator';
import { DevConnectionRow, DeveloperRow, developersConnection, NewDevConnectionRow } from '../../database/schemas';
import { DevelopersService } from '../../users/developers/developers.service';
import { CreateDevelopersConnectionDto } from './dto/create-developer-connection.dto';

export interface ExternalProfile {
    provider: string;
    providerId: string;
    email: string;
    emailVerified: boolean;
    firstName?: string;
    lastName?: string;
    avatarUrl?: string;
    rawProfile?: unknown;
}

@Injectable()
export class DevelopersConnectionService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        private readonly devService: DevelopersService,
        private readonly rolesService: RolesService,
        private readonly logsService: LogsService,
    ) {}

    async findOrCreateDeveloperConnection(profile: ExternalProfile, idTenant?: string): Promise<DeveloperRow> {
        // 1 - check if developer got IdP connection ?
        const existingConnection = await this.findByProvider(profile.provider, profile.providerId);

        if (existingConnection) {
            await this.updateLastUsedDate(existingConnection.idConnection);
            const dev = await this.devService.findById(existingConnection.idDeveloper);

            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Developer authenticated via "${profile.provider}" (existing connection)`,
                entityType: 'dev_connection',
                idTenant,
                entityId: existingConnection.idConnection,
                actorType: 'developer',
                actorId: dev.idDeveloper,
            });
            return dev;
        }

        // 2. check if dev actually exists
        // ONLY if email from IdP verified
        // let dev: DeveloperRow | undefined;
        // if (profile.emailVerified) {
        //     try {
        //         dev = await this.devService.findByEmail(profile.email);
        //     } catch (error) {
        //         dev = undefined;
        //     }
        // }

        // // 3. If dev doesnt exist, we create it
        let dev = await this.devService.findByEmail(profile.email);
        if (!dev) {
            dev = await this.devService.create({
                email: profile.email,
                emailVerified: profile.emailVerified,
                name: profile.lastName!,
                firstName: profile.firstName!,
                avatarUrl: profile.avatarUrl,
            });
        }

        // exist or not, we always create the IdP new line
        const selfActor: AuthenticatedActor = { type: 'developer', id: dev.idDeveloper, roles: [] };
        await this.link({
            idDeveloper: dev.idDeveloper,
            provider: profile.provider,
            providerId: profile.providerId,
            emailAtProvider: profile.email,
            rawProfile: profile.rawProfile
        }, selfActor);

        // LOGS
        await this.logsService.record({
            status: 'SUCCESS',
            type: 'AUTH',
            description: `Developer authenticated via "${profile.provider}" (${!dev ? 'new account' : 'linked to existing account'})`,
            entityType: 'dev_connection',
            entityId: dev.idDeveloper,
            idTenant,
            actorType: 'developer',
            actorId: dev.idDeveloper,
        });
        return dev;
    }

    async link(dto: CreateDevelopersConnectionDto, actor: AuthenticatedActor): Promise<DevConnectionRow> {
        try {
            const [conn] = await this.db
                .insert(developersConnection)
                .values(dto as NewDevConnectionRow)
                .onConflictDoUpdate({
                    target: [developersConnection.idDeveloper, developersConnection.provider],
                    set: {
                        lastUsedAt: new Date(),
                    },
                })
                .returning();
                
            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Linked "${dto.provider}" connection to dev`,
                entityType: 'dev_connection',
                entityId: conn.idConnection,
                actorType: actor.type,
                actorId: actor.id,
            });
            return conn;
        }
        catch (err: any) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to link "${dto.provider}" connection for developer ${dto.idDeveloper}`,
                entityType: 'dev_connection',
                entityId: dto.idDeveloper,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message },
            });
            throw err;
        }
    }
    
    async unlink(actor: AuthenticatedActor, provider: string): Promise<void> {
        const identities = await this.findAllByIdDev(actor.id);

        if (identities.length <= 1) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to delete connection for developer ${actor.id}: cannot unlink the last connection.`,
                entityType: 'dev_connection',
                entityId: actor.id,
                actorType: actor.type,
                actorId: actor.id,
            });
            throw new BadRequestException('Cannot unlike the last connection.');
        }

        const target = identities.find((i) => i.provider === provider);
        if (!target) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to delete connection for developer ${actor.id}: no connection for provider ${provider}.`,
                entityType: 'dev_connection',
                entityId: actor.id,
                actorType: actor.type,
                actorId: actor.id,
            });
            throw new NotFoundException(`No connection for provider ${provider}.`);
        }

        await this.db
            .delete(developersConnection)
            .where(and(
                eq(developersConnection.idDeveloper, actor.id),
                eq(developersConnection.provider, provider),
            ));
            
        // LOGS
        await this.logsService.record({
            status: 'SUCCESS',
            type: 'API_OPERATION',
            description: `Deleting connection "${provider}" for developer "${actor.id}"`,
            entityType: 'dev_connection',
            entityId: target.idConnection,
            actorType: actor.type,
            actorId: actor.id,
        });
    }

    async findByProvider(provider: string, providerId: string): Promise<DevConnectionRow> {
        const [connection] = await this.db
            .select()
            .from(developersConnection)
            .where(and(
                eq(developersConnection.provider, provider),
                eq(developersConnection.providerId, providerId),
            ));
        return connection;
    }

    async findAllByIdDev(idDev: string): Promise<DevConnectionRow[]> {
        const result = await this.db
            .select()
            .from(developersConnection)
            .where(eq(developersConnection.idDeveloper, idDev));

        return result;
    }

    async updateLastUsedDate(idConnection: string) {
        await this.db
            .update(developersConnection)
            .set({ lastUsedAt: new Date() })
            .where(eq(developersConnection.idConnection, idConnection));
    }

    async delete(idConnection: string, actor: AuthenticatedActor): Promise<void> {
        try {
            await this.db.delete(developersConnection).where(eq(developersConnection.idConnection, idConnection));

            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Deleted connection ${idConnection}`,
                entityType: 'dev_connection',
                entityId: idConnection,
                actorType: actor.type,
                actorId: actor.id,
            });
        } catch (err: any) {
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to delete connection ${idConnection}`,
                entityType: 'dev_connection',
                entityId: idConnection,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message },
            });
            throw err;
        }
    }
}
