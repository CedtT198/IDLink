import { ConflictException, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { count, eq, ilike, SQL } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRow, users, NewUserRow } from './users.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { usersApplication } from '../users-application/users-application.schema';
import { applications } from '../applications/applications.schema';
import { LogsService } from '../logs/logs.service';
import { AuthenticatedActor } from '../auth/decorator/current-actor.decorator';

@Injectable()
export class UsersService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        private readonly logsService: LogsService
    ) {}


    // USER
    async findAllUsersInTenant(idTenant?: string): Promise<UserRow[]> {
        const conditions: SQL[] = [];

        if (idTenant) {
            conditions.push(eq(applications.idTenant, idTenant));
        }

        return this.db
            .select({
                idUser: users.idUser,
                email: users.email,
                emailVerified: users.emailVerified,
                name: users.name,
                firstName: users.firstName,
                phoneNumber: users.phoneNumber,
                avatarUrl: users.avatarUrl,
                latestLog: users.latestLog,
                creationDate: users.creationDate,
                updateDate: users.updateDate,
            })
            .from(users)
            .innerJoin(usersApplication, eq(usersApplication.idUser, users.idUser))
            .innerJoin(applications, eq(applications.idApplication, usersApplication.idApplication))
            .where(conditions.length ? conditions[0] : undefined);
    }

    async create(dto: CreateUserDto): Promise<UserRow> {
        try {
            const [user] = await this.db
                .insert(users)
                .values(dto as NewUserRow)
                .returning();

            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `New user account "${user.email}"`,
                entityType: 'users',
                entityId: user.idUser,
                actorType: 'user',
                actorId: user.idUser,
            });
            return user;
        } catch (err: any) {
            const pgCode = err.code ?? err.cause?.code;

            if (pgCode === '23505') {
                // LOGS
                await this.logsService.record({
                    status: 'FAILURE',
                    type: 'API_OPERATION',
                    description: `Failed because this email has already an existing account: "${dto.email}".`,
                    entityType: 'users',
                    actorType: 'user',
                    metadata: { error: err.message, code: pgCode },
                });
                throw new ConflictException('This email has already an existing account.');
            }

            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to create user "${dto.email}"`,
                entityType: 'users',
                actorType: 'user',
                metadata: { error: err.message, code: pgCode },
            });
            console.error('Failed to create user', err);
            throw new InternalServerErrorException('Unable to create user.');
        }
    }

    async findAll(page = 1, limit = 20, search?: string): Promise<PaginatedResult<UserRow>> {
        const safeLimit = Math.min(limit, 100);
        const offset = (page - 1) * safeLimit;
        const whereClause = search ? ilike(users.email, `%${search}%`) : undefined;

        const [items, totalResult] = await Promise.all([
            this.db.select().from(users).where(whereClause).limit(safeLimit).offset(offset),
            this.db.select({ total: count() }).from(users).where(whereClause),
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

    async findById(idUser: string): Promise<UserRow> {
        const [user] = await this.db
            .select()
            .from(users)
            .where(eq(users.idUser, idUser));

        // if (!user) {
        //     throw new NotFoundException(`User with ID:${idUser} not found.`);
        // }
        return user ?? null;
    }
    
    async findByEmail(email: string): Promise<UserRow> {
        const [user] = await this.db
            .select()
            .from(users)
            .where(eq(users.email, email));

        // if (!user) {
        //     throw new NotFoundException(`User with email ${email} doesn\'t exist.`);
        // }
        return user ?? null;
    }

    async update(idUser: string, dto: UpdateUserDto, actor: AuthenticatedActor): Promise<UserRow> {
        await this.findById(idUser);

        try {
            const [updated] = await this.db
                .update(users)
                .set({ ...dto, updateDate: new Date() })
                .where(eq(users.idUser, idUser))
                .returning();

            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Updated user "${updated.email}"`,
                entityType: 'users',
                entityId: idUser,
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
                description: `Failed to update user ${idUser}`,
                entityType: 'users',
                entityId: idUser,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message },
            });
            throw err;
        }
    }

    async delete(idUser: string, actor: AuthenticatedActor): Promise<void> {
        const user = await this.findById(idUser);

        try {
            await this.db.delete(users).where(eq(users.idUser, idUser));

            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Deleted user "${user?.email ?? idUser}"`,
                entityType: 'users',
                entityId: idUser,
                actorType: actor.type,
                actorId: actor.id,
            });
        }
        catch (err: any) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to delete user ${idUser}`,
                entityType: 'users',
                entityId: idUser,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message },
            });
            throw err;
        }
    }
}
