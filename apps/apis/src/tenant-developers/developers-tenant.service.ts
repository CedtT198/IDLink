import { Inject, Injectable } from '@nestjs/common';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { developersTenant, DeveloperTenantRow, NewDeveloperTenantRow } from './developers-tenant.schema';
import { LogsService } from '../logs/logs.service';

@Injectable()
export class DevelopersTenantService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        private readonly logsService: LogsService
    ) {}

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
