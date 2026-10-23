import { ConflictException, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { count, eq, and, ilike, SQL, or } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { CreateUserDto } from './dto/create-user.dto';
import { UserRow, users, NewUserRow } from './users.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { usersApplication } from '../users-application/users-application.schema';
import { applications } from '../applications/applications.schema';
import { LogsService } from '../logs/logs.service';
import { AuthenticatedActor } from '../auth/decorator/current-actor.decorator';
import { DevelopersTenantService } from '../tenant-developers/developers-tenant.service';

@Injectable()
export class UsersService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        private readonly logsService: LogsService,
        private readonly devTenantService: DevelopersTenantService
    ) {}


    // USER
    async findAllInTenant(idTenant?: string, search?: string): Promise<UserRow[]> {
        const conditions: SQL[] = [];

        if (idTenant) {
            conditions.push(eq(applications.idTenant, idTenant));
        }

        const term = search?.trim();
        if (term) {
            const pattern = `%${term.replace(/[\\%_]/g, '\\$&')}%`;
            conditions.push(or(ilike(users.name, pattern), ilike(users.firstName, pattern))!);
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
            .where(and(...conditions));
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

        return user ?? null;
    }


    async findByEmail(email: string): Promise<UserRow> {
        const [user] = await this.db
            .select()
            .from(users)
            .where(eq(users.email, email));

        return user ?? null;
    }


    async getTenantIdsForUser(idUser: string): Promise<string[]> {
        const rows = await this.db
            .selectDistinct({ idTenant: applications.idTenant })
            .from(usersApplication)
            .innerJoin(applications, eq(applications.idApplication, usersApplication.idApplication))
            .where(eq(usersApplication.idUser, idUser));
 
        return rows.map((r) => r.idTenant);
    }


    async belongsToTenant(idUser: string, idTenant: string): Promise<boolean> {
        const [row] = await this.db
            .select({ idApplication: usersApplication.idApplication })
            .from(usersApplication)
            .innerJoin(applications, eq(applications.idApplication, usersApplication.idApplication))
            .where(and(eq(usersApplication.idUser, idUser), eq(applications.idTenant, idTenant)))
            .limit(1);
 
        return !!row;
    }


    async findByEmailInTenant(email: string, idTenant: string) {
        const [user] = await this.db
            .selectDistinct({
                idUser: users.idUser,
                email: users.email,
                name: users.name,
                phoneNumber: users.phoneNumber,
                firstName: users.firstName,
                emailVerified: users.emailVerified,
                avatarUrl: users.avatarUrl,
                latestLog: users.latestLog,
                creationDate: users.creationDate,
                updateDate: users.updateDate,
            })
            .from(users)
            .innerJoin(usersApplication, eq(usersApplication.idUser, users.idUser))
            .innerJoin(applications, eq(applications.idApplication, usersApplication.idApplication))
            .where(and(eq(users.email, email), eq(applications.idTenant, idTenant)));
 
        if (!user) throw new NotFoundException('User not found in this tenant.');
        return user;
    }

 
    async findByIdInTenant(idUser: string, idTenant: string): Promise<UserRow> {
        const [user] = await this.db
            .selectDistinct({
                idUser: users.idUser,
                email: users.email,
                name: users.name,
                firstName: users.firstName,
                phoneNumber: users.phoneNumber,
                emailVerified: users.emailVerified,
                avatarUrl: users.avatarUrl,
                latestLog: users.latestLog,
                creationDate: users.creationDate,
                updateDate: users.updateDate,
            })
            .from(users)
            .innerJoin(usersApplication, eq(usersApplication.idUser, users.idUser))
            .innerJoin(applications, eq(applications.idApplication, usersApplication.idApplication))
            .where(and(eq(users.idUser, idUser), eq(applications.idTenant, idTenant)));

            return user ?? null;
    }



    async findByIdForActor(idUser: string, actor: AuthenticatedActor) {
        const [user] = await this.db.select().from(users).where(eq(users.idUser, idUser));
        if (!user) throw new NotFoundException('User not found.');
 
        await this.assertActorCanAccess(user, actor);
        return user;
    }

    
    async updateForActor(idUser: string, dto: any, actor: AuthenticatedActor) {
        const [user] = await this.db.select().from(users).where(eq(users.idUser, idUser));
        if (!user) throw new NotFoundException('User not found.');
        await this.assertActorCanAccess(user, actor);
 
        const [updated] = await this.db
            .update(users)
            .set({ ...dto, updateDate: new Date() })
            .where(eq(users.idUser, idUser))
            .returning();
        return updated;
    }
 

    async deleteForActor(idUser: string, actor: AuthenticatedActor): Promise<void> {
        const [user] = await this.db.select().from(users).where(eq(users.idUser, idUser));
        if (!user) throw new NotFoundException('User not found.');
        await this.assertActorCanAccess(user, actor);
 
        await this.db.delete(users).where(eq(users.idUser, idUser));
    }


    private async assertActorCanAccess(user: { idUser: string }, actor: AuthenticatedActor): Promise<void> {
        if (actor.type === 'user') {
            if (actor.id !== user.idUser) throw new NotFoundException('User not found.');
            return;
        }
 
        const [devTenantIds, userTenantIds] = await Promise.all([
            this.devTenantService.findTenantIdsByDeveloper(actor.id),
            this.getTenantIdsForUser(user.idUser),
        ]);
 
        const hasOverlap = userTenantIds.some((t) => devTenantIds.includes(t));
        if (!hasOverlap) throw new NotFoundException('User not found.');
    }
}
