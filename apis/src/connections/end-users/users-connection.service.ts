import { BadRequestException, Inject, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { NewUserConnectionRow, UserConnectionRow, usersConnection } from './users-connection.schema';
import { CreateUsersConnectionDto } from './dto/create-users-connection.dto';
import { AuthenticatedActor } from '../../auth/decorator/current-actor.decorator';
import { DRIZZLE, type DrizzleDB } from '../../database/database.module';
import { LogsService } from '../../logs/logs.service';
import { UserRow } from '../../users/users.schema';
import { UsersService } from '../../users/users.service';
import { ExternalProfile } from '../developers/developers-connection.service';

@Injectable()
export class UsersConnectionService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        private readonly usersService: UsersService,
        private readonly logsService: LogsService,
    ) {}

    async findOrCreateUserConnection(profile: ExternalProfile, idTenant?: string): Promise<UserRow> {
        if (!idTenant) {
            throw new UnauthorizedException('Missing tenant context.');
        }

        // 1 - check if user got IdP connection ?
        const existingConnection = await this.findByProvider(profile.provider, profile.providerId);

        if (existingConnection) {
            const user = await this.usersService.findById(existingConnection.idUser);
            
            // the connection has to be in the same tenant as where the user is trying to log in
            const belongsToTenant = await this.usersService.belongsToTenant(user.idUser, idTenant);
            if (!belongsToTenant) {
                await this.logsService.record({
                    status: 'FAILURE',
                    type: 'SECURITY',
                    description: `Connection tenant mismatch for provider "${profile.provider}"`,
                    entityType: 'users_connection',
                    idTenant,
                    entityId: existingConnection.idConnection,
                    metadata: { expectedTenant: idTenant },
                });
                throw new UnauthorizedException('This account does not belong to this tenant.');
            }

            await this.updateLastUsedDate(existingConnection.idConnection);
            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `User authenticated via "${profile.provider}" (existing connection)`,
                entityType: 'users_connection',
                idTenant,
                entityId: existingConnection.idConnection,
                actorType: 'user',
                actorId: user.idUser,
            });
            return user;
        }

        // 2. check if user actually exists
        // ONLY if email from IdP verified
        // let user: UserRow | undefined;
        // if (profile.emailVerified) {
        //     try {
        //         user = await this.usersService.findByEmailInTenant(profile.email, idTenant);
        //     } catch (error) {
        //         user = undefined;
        //     }
        // }

        // 3. If user doesnt exist, we create it
        let user = await this.usersService.findByEmailInTenant(profile.email, idTenant);
        if (!user) {
            user = await this.usersService.create({
                email: profile.email,
                emailVerified: profile.emailVerified,
                name: profile.lastName!,
                firstName: profile.firstName!,
                avatarUrl: profile.avatarUrl,
                // idTenant,
            });
        }

        // exist or not, we always create the IdP new line
        const selfActor: AuthenticatedActor = { type: 'user', id: user.idUser, roles: [] };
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
            description: `User authenticated via "${profile.provider}" (${!user ? 'new account' : 'linked to existing account'})`,
            entityType: 'users',
            entityId: user.idUser,
            idTenant,
            actorType: 'user',
            actorId: user.idUser,
            metadata: { idTenant  }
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
    
    async unlink(actor: AuthenticatedActor, provider: string, ): Promise<void> {
        const identities = await this.findAllByIdUser(actor.id);

        if (identities.length <= 1) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to delete connection for user ${actor.id}: cannot unlink the last connection.`,
                entityType: 'users_connection',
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
                description: `Failed to delete connection for user ${actor.id}: no connection for provider ${provider}.`,
                entityType: 'users_connection',
                entityId: actor.id,
                actorType: actor.type,
                actorId: actor.id,
            });
            throw new NotFoundException(`No connection for provider ${provider}.`);
        }

        await this.db
            .delete(usersConnection)
            .where(and(
                eq(usersConnection.idUser, actor.id),
                eq(usersConnection.provider, provider),
            ));
            
        // LOGS
        await this.logsService.record({
            status: 'SUCCESS',
            type: 'API_OPERATION',
            description: `Deleting connection "${provider}" for user "${actor.id}"`,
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
