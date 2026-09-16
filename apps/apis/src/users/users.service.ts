import { ConflictException, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { count, eq, ilike, SQL } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserRow, users, NewUserRow } from './users.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { usersApplication } from '../users-application/users-application.schema';
import { applications } from '../applications/applications.schema';

@Injectable()
export class UsersService {
    constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB,) {}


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
            return user;
        } catch (err: any) {
            console.log('ERROR CREATING USER\n');
            const pgCode = err.code ?? err.cause?.code;

            if (pgCode === '23505') {
                throw new ConflictException('This email has already an existing account.');
            }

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

    async update(idUser: string, dto: UpdateUserDto): Promise<UserRow> {
        await this.findById(idUser);

        const [updated] = await this.db
            .update(users)
            .set({ ...dto, updateDate: new Date() })
            .where(eq(users.idUser, idUser))
            .returning();

        return updated;
    }

    async delete(idUser: string): Promise<void> {
        // await this.findById(idUser);
        await this.db.delete(users).where(eq(users.idUser, idUser));
    }
}
