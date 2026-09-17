import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { NewUserConnectionRow, UserConnectionRow, usersConnection } from './users-connection.schema';
import { CreateUsersConnectionDto } from './dto/create-users-connection.dto';
import { RolesService } from '../roles/roles.service';
import { UsersService } from '../users/users.service';
import { UserRow } from '../users/users.schema';
import { LogsService } from '../logs/logs.service';
import { AuthenticatedActor } from '../auth/decorator/current-actor.decorator';

interface ExternalProfile {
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
export class UsersConnectionService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        private readonly usersService: UsersService,
        private readonly rolesService: RolesService,
        private readonly logsService: LogsService,
    ) {}

    async findOrCreateUserConnection(profile: ExternalProfile): Promise<UserRow> {
        // 1 - check if user got IdP connection ?
        const existingConnection = await this.findByProvider(profile.provider, profile.providerId);

        if (existingConnection) {
            await this.updateLastUsedDate(existingConnection.idConnection);
            const user = await this.usersService.findById(existingConnection.idUser);

            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `User authenticated via "${profile.provider}" (existing connection)`,
                entityType: 'users_connection',
                entityId: existingConnection.idConnection,
                actorType: 'user',
                actorId: user.idUser,
            });
            return user;
        }

        // 2. check if user actually exists
        // ONLY if email from IdP verified
        let user: UserRow | undefined;
        if (profile.emailVerified) {
            try {
                user = await this.usersService.findByEmail(profile.email);
            } catch (error) {
                user = undefined;
            }
        }

        // 3. If user doesnt exist, we create it
        const selfActor: AuthenticatedActor = { type: 'user', id: user!.idUser, roles: [] };
        const isNewAccount = !user;
        if (!user) {
            user = await this.usersService.create({
                email: profile.email,
                emailVerified: profile.emailVerified,
                name: profile.lastName!,
                firstName: profile.firstName!,
                avatarUrl: profile.avatarUrl,
            }, selfActor);
        }

        // exist or not, we always create the IdP new line
        await this.link({
            idUser: user.idUser,
            provider: profile.provider,
            providerId: profile.providerId,
            emailAtProvider: profile.email,
            rawProfile: profile.rawProfile
        }, selfActor);

        // LOGS
        await this.logsService.record({
            status: 'SUCCESS',
            type: 'AUTH',
            description: `User authenticated via "${profile.provider}" (${isNewAccount ? 'new account' : 'linked to existing account'})`,
            entityType: 'users',
            entityId: user.idUser,
            actorType: 'user',
            actorId: user.idUser,
        });
        return user;
    }

    async link(dto: CreateUsersConnectionDto, actor: AuthenticatedActor): Promise<UserConnectionRow> {
        try {
            const [conn] = await this.db
                .insert(usersConnection)
                .values(dto as NewUserConnectionRow)
                .onConflictDoUpdate({
                    target: [usersConnection.idUser, usersConnection.provider],
                    set: {
                        lastUsedAt: new Date(),
                    },
                })
                .returning();
                
            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Linked "${dto.provider}" connection to user`,
                entityType: 'users_connection',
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
                description: `Failed to link "${dto.provider}" connection for user ${dto.idUser}`,
                entityType: 'users_connection',
                entityId: dto.idUser,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message },
            });
            throw err;
        }
    }
    
    async unlink(idUser: string, provider: string, actor: AuthenticatedActor): Promise<void> {
        const identities = await this.findAllByIdUser(idUser);

        if (identities.length <= 1) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to delete connection for user ${idUser}: cannot unlink the last connection.`,
                entityType: 'users_connection',
                entityId: idUser,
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
                description: `Failed to delete connection for user ${idUser}: no connection for provider ${provider}.`,
                entityType: 'users_connection',
                entityId: idUser,
                actorType: actor.type,
                actorId: actor.id,
            });
            throw new NotFoundException(`No connection for provider ${provider}.`);
        }

        await this.db
            .delete(usersConnection)
            .where(and(
                eq(usersConnection.idUser, idUser),
                eq(usersConnection.provider, provider),
            ));
            
        // LOGS
        await this.logsService.record({
            status: 'SUCCESS',
            type: 'API_OPERATION',
            description: `Deleting connection "${provider}" for user "${idUser}"`,
            entityType: 'users_connection',
            entityId: target.idConnection,
            actorType: actor.type,
            actorId: actor.id,
        });
    }

    async findByProvider(provider: string, providerId: string): Promise<UserConnectionRow> {
        const [connection] = await this.db
            .select()
            .from(usersConnection)
            .where(and(
                eq(usersConnection.provider, provider),
                eq(usersConnection.providerId, providerId),
            ));
        return connection;
    }

    async findAllByIdUser(idUser: string): Promise<UserConnectionRow[]> {
        const result = await this.db
            .select()
            .from(usersConnection)
            .where(eq(usersConnection.idUser, idUser));

        return result;
    }

    async updateLastUsedDate(idConnection: string) {
        await this.db
            .update(usersConnection)
            .set({ lastUsedAt: new Date() })
            .where(eq(usersConnection.idConnection, idConnection));
    }

    async delete(idConnection: string, actor: AuthenticatedActor): Promise<void> {
        try {
            await this.db.delete(usersConnection).where(eq(usersConnection.idConnection, idConnection));

            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Deleted connection ${idConnection}`,
                entityType: 'users_connection',
                entityId: idConnection,
                actorType: actor.type,
                actorId: actor.id,
            });
        } catch (err: any) {
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to delete connection ${idConnection}`,
                entityType: 'users_connection',
                entityId: idConnection,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message },
            });
            throw err;
        }
    }
}
