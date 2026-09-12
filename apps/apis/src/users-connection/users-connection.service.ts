import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { NewUserConnectionRow, UserConnectionRow, usersConnection } from '../users-connection/users-connection.schema';
import { CreateUsersConnectionDto } from '../users-connection/create-users-connection.dto';
import { RolesService } from '../roles/roles.service';
import { UsersService } from '../users/users.service';
import { UserRow } from '../users/users.schema';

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
        private readonly rolesService: RolesService
    ) {}

    async findOrCreateUserConnection(profile: ExternalProfile): Promise<UserRow> {
        // 1 - check if user got IdP connection ?
        const existingConnection = await this.findByProvider(profile.provider, profile.providerId);

        if (existingConnection) {
            await this.updateLastUsedDate(existingConnection.idConnection);
            return await this.usersService.findById(existingConnection.idUser);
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
        if (!user) {
            user = await this.usersService.create({
                email: profile.email,
                emailVerified: profile.emailVerified,
                name: profile.lastName!,
                firstName: profile.firstName!,
                avatarUrl: profile.avatarUrl,
            });

            // assign the role 'developer' for all new users
            await this.rolesService.assignDevRole(user.idUser);
        }

        // exist or not, we always create the IdP new line
        await this.link({
            idUser: user.idUser,
            provider: profile.provider,
            providerId: profile.providerId,
            emailAtProvider: profile.email,
            rawProfile: profile.rawProfile
        });

        return user;
    }

    async link(dto: CreateUsersConnectionDto): Promise<UserConnectionRow> {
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
        return conn;
    }
    
    async unlink(idUser: string, provider: string): Promise<void> {
        const identities = await this.findAllByIdUser(idUser);

        if (identities.length <= 1) {
            throw new BadRequestException('Cannot unlike the last connection.');
        }

        const target = identities.find((i) => i.provider === provider);
        if (!target) {
            throw new NotFoundException(`No connection for provider ${provider}.`);
        }

        await this.db
            .delete(usersConnection)
            .where(and(
                eq(usersConnection.idUser, idUser),
                eq(usersConnection.provider, provider),
            ));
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

    async delete(idConnection: string): Promise<void> {
        // await this.findById(idConnection);
        await this.db.delete(usersConnection).where(eq(usersConnection.idConnection, idConnection));
    }
}
