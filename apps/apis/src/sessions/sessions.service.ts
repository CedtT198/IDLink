import { Inject, Injectable } from '@nestjs/common';
import { count, eq, ilike } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { Session, sessions } from './sessions.schema';
import { PaginatedResult } from '../utils/paginated-results';

@Injectable()
export class SessionsService {
    constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB) {}

    async create(sess: Session): Promise<Session> {
        try {
            const [session] = await this.db
                .insert(sessions)
                .values(sess)
                .returning();
            return session;
        } catch (err: any) {
            throw err;
        }
    }

    async findAll(page = 1, limit = 20, search?: string): Promise<PaginatedResult<Session>> {
        const safeLimit = Math.min(limit, 100);
        const offset = (page - 1) * safeLimit;

        const [items, totalResult] = await Promise.all([
            this.db.select().from(sessions).limit(safeLimit).offset(offset),
            this.db.select({ total: count() }).from(sessions),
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

    async findAllById(idUser: string): Promise<Session[]> {
        const result = await this.db
            .select()
            .from(sessions)
            .where(eq(sessions.idUser, idUser));

        return result;
    }

    async delete(idSession: string): Promise<void> {
        await this.db.delete(sessions).where(eq(sessions.idSession, idSession));
    }
}
