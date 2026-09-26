import { Injectable, Inject, NotFoundException, forwardRef } from '@nestjs/common';
import { and, desc, eq, ilike, sql, SQL, gte, lte } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { LogRow, logs, NewLogRow } from './logs.schema';
import { FilterLogsDto } from './logs-filter.dto';
import { PaginatedResult } from '../utils/paginated-results';
import { AuthenticatedActor } from '../auth/decorator/current-actor.decorator';
import { DevelopersTenantService } from '../tenant-developers/developers-tenant.service';

@Injectable()
export class LogsService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        @Inject(forwardRef(() => DevelopersTenantService))
        private readonly devTenantService: DevelopersTenantService
    ) {}

    /**
     * Méthode utilitaire à appeler partout dans l'app pour logger une action.
     * Ex: this.logsService.record({
     *       status: 'SUCCESS',
     *       type: 'API_OPERATION',
     *       description: 'Get by ID User',
     *       entityType: 'users',
     *       entityId: String(user.id),
     *       userId: currentUser.id,
     *       applicationId: app.id,
     *     });
     */

    async record(data: NewLogRow) {
        console.log(data.description);
        try {
            const [created] = await this.db
                .insert(logs)
                .values(data)
                .returning();
            return created;
        } catch (err) {
            console.error('Failed to write log: ', err);
            return null;
        }
    }

    async findAll(query: FilterLogsDto): Promise<PaginatedResult<LogRow>> {
        const { search, status, type, entityType, idApplication, idUser, idTenant, idDeveloper, page, limit, startDate, endDate, actorType, actorId } = query;

        const conditions: SQL[] = [];

        if (search) conditions.push(ilike(logs.description, `%${search}%`));
        if (status) conditions.push(eq(logs.status, status));
        if (type) conditions.push(eq(logs.type, type as any));
        if (entityType) conditions.push(eq(logs.entityType, entityType));
        if (idApplication) conditions.push(eq(logs.idApplication, idApplication));
        if (idUser) conditions.push(eq(logs.idUser, idUser));
        if (idTenant) conditions.push(eq(logs.idTenant, idTenant));
        if (idDeveloper) conditions.push(eq(logs.idDeveloper, idDeveloper));
        if (startDate) conditions.push(gte(logs.creationDate, new Date(startDate)));
        if (endDate) conditions.push(lte(logs.creationDate, new Date(endDate)));
        if (actorType) conditions.push(eq(logs.actorType, actorType));
        if (actorId) conditions.push(eq(logs.actorId, actorId));

        const whereClause = conditions.length ? and(...conditions) : undefined;

        const [items, totalResult] = await Promise.all([
            this.db
                .select()
                .from(logs)
                .where(whereClause)
                .orderBy(desc(logs.creationDate))
                .limit(limit)
                .offset((page - 1) * limit),
                
            this.db
                .select({ count: sql<number>`count(*)` })
                .from(logs)
                .where(whereClause),
        ]);

        const total = Number(totalResult[0]?.count ?? 0);

        return {
            items,
            meta: {
                page,
                limit: limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findOneForActor(idLog: string, actor: AuthenticatedActor) {
        const [log] = await this.db.select().from(logs).where(eq(logs.idLog, idLog));
        if (!log) throw new NotFoundException('Log not found.');
 
        if (log.actorType === actor.type && log.actorId === actor.id) {
            return log;
        }
 
        if (actor.type === 'developer' && log.idTenant) {
            const tenantIds = await this.devTenantService.findTenantIdsByDeveloper(actor.id);
            if (tenantIds.includes(log.idTenant)) return log;
        }
 
        throw new NotFoundException('Log not found.');
    }

}