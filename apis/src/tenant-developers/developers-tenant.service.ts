import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { developersTenant, DeveloperTenantRow, NewDeveloperTenantRow } from './developers-tenant.schema';
import { LogsService } from '../logs/logs.service';
import { and, eq } from 'drizzle-orm';

@Injectable()
export class DevelopersTenantService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        @Inject(forwardRef(() => LogsService))
        private readonly logsService: LogsService
    ) {}

    async hasAccess(idDeveloper: string, idTenant: string): Promise<boolean> {
        const [row] = await this.db
            .select({ idTenant: developersTenant.idTenant })
            .from(developersTenant)
            .where(and(eq(developersTenant.idDeveloper, idDeveloper), eq(developersTenant.idTenant, idTenant)))
            .limit(1);
 
        return !!row;
    }
    
    async findTenantIdsByDeveloper(idDeveloper: string): Promise<string[]> {
        const rows = await this.db
            .select({ idTenant: developersTenant.idTenant })
            .from(developersTenant)
            .where(eq(developersTenant.idDeveloper, idDeveloper));
 
        return rows.map((r) => r.idTenant);
    }


    async create(dto: {idDeveloper: string, idTenant: string}): Promise<DeveloperTenantRow> {
        try {   
            const [devTenant] = await this.db
                .insert(developersTenant)
                .values({role: "owner", ...dto as NewDeveloperTenantRow})
                .returning();

            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Linked developer to tenant as "${devTenant.role}"`,
                entityType: 'developers_tenant',
                entityId: `${dto.idDeveloper}:${dto.idTenant}`,
                idTenant: dto.idTenant,
                actorType: 'developer',
                actorId: dto.idDeveloper,
            });
            return devTenant;
        } catch (err: any) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to link developer ${dto.idDeveloper} to tenant ${dto.idTenant}`,
                entityType: 'developers_tenant',
                entityId: `${dto.idDeveloper}:${dto.idTenant}`,
                idTenant: dto.idTenant,
                actorType: 'developer',
                actorId: dto.idDeveloper,
                metadata: { error: err.message, code: err.code },
            });
            throw err;
        }
    }
}
