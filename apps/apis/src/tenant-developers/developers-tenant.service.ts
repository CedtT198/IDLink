import { Inject, Injectable } from '@nestjs/common';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { developersTenant, DeveloperTenantRow, NewDeveloperTenantRow } from './developers-tenant.schema';

@Injectable()
export class DevelopersTenantService {
    constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB) {}

    async create(dto: {idDeveloper: string, idTenant: string}): Promise<DeveloperTenantRow> {
        try {   
            const [devTenant] = await this.db
                .insert(developersTenant)
                .values({role: "owner", ...dto as NewDeveloperTenantRow})
                .returning();
            
                return devTenant;
        } catch (err: any) {
            throw err;
        }
    }
}
