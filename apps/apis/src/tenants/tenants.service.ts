import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { count, eq, and, inArray } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { NewTenantRow, TenantRow, tenants } from '../tenants/tenants.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { environment, EnvironmentRow } from './env/environment.schema';
import { developersTenant } from '../tenant-developers/developers-tenant.schema';
import { UpdateTenantDto } from './dto/update-tenant.dto';

@Injectable()
export class TenantsService {
    constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB) {}

    async getCurrent(idDev: string): Promise<TenantRow> {
        const [tenant] = await this.db
            .select({
                idTenant: tenants.idTenant,
                name: tenants.name,
                friendlyName: tenants.friendlyName,
                logo: tenants.logo,
                isCurrent: tenants.isCurrent,
                idEnvironment: tenants.idEnvironment,
                creationDate: tenants.creationDate,
                updateDate: tenants.updateDate,
                lastUse: tenants.lastUse
            })
            .from(tenants)
            .innerJoin(developersTenant, eq(developersTenant.idTenant, tenants.idTenant))
            .where(and(eq(developersTenant.idDeveloper, idDev), eq(tenants.isCurrent, true)));
        
        return tenant ?? null;
    }

    async setCurrent(idTenant: string, idDev: string): Promise<TenantRow> {
        // check if tenant is really for this User
        const [devTenant] = await this.db
            .select()
            .from(developersTenant)
            .where(and(eq(developersTenant.idTenant, idTenant), eq(developersTenant.idDeveloper, idDev)));

        console.log(devTenant);

        if (!devTenant) {
            throw new NotFoundException(`Tenant ${idTenant} not found for user ${idDev}.`);
        }

        return this.db.transaction(async (tx) => {
            // Set all tenants isCurrent columns to false
            await tx
                .update(tenants)
                .set({ isCurrent: false })
                .where(
                    inArray(
                        tenants.idTenant,
                        tx
                            .select({ idTenant: developersTenant.idTenant })
                            .from(developersTenant)
                            .where(eq(developersTenant.idDeveloper, idDev)),
                    ),
                );

            // Set the targeted one to true
            const [updated] = await tx
                .update(tenants)
                .set({ isCurrent: true, updateDate: new Date() })
                .where(eq(tenants.idTenant, idTenant))
                .returning();

            return updated;
        });
    }

    async create(dto: CreateTenantDto): Promise<TenantRow> {
        try {
            const [tenant] = await this.db
                .insert(tenants)
                .values(dto as NewTenantRow)
                .returning();
            
            return tenant;
        } catch (err: any) {
            throw err;
        }
    }

    async findAllEnvironment(): Promise<EnvironmentRow[]> {
        const result = await this.db
            .select()
            .from(environment);

        return result;
    }

    async findAll(page = 1, limit = 20, search?: string): Promise<PaginatedResult<TenantRow>> {
        const safeLimit = Math.min(limit, 100);
        const offset = (page - 1) * safeLimit;

        const [items, totalResult] = await Promise.all([
            this.db.select().from(tenants).limit(safeLimit).offset(offset),
            this.db.select({ total: count() }).from(tenants),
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

    async findAdminTenant(): Promise<TenantRow> {
        const result = await this.db
            .select()
            .from(tenants)
            .where(eq(tenants.name, 'admin-tenant'));

        return result[0];
    }

    async findAllDevTenants(idDev: string): Promise<TenantRow[]> {
        const result = await this.db
            .select({
                idTenant: tenants.idTenant,
                name: tenants.name,
                friendlyName: tenants.friendlyName,
                logo: tenants.logo,
                isCurrent: tenants.isCurrent,
                idEnvironment: tenants.idEnvironment,
                creationDate: tenants.creationDate,
                updateDate: tenants.updateDate,
                lastUse: tenants.lastUse
            })
            .from(tenants)
            .innerJoin(developersTenant, eq(developersTenant.idTenant, tenants.idTenant))
            .where(eq(developersTenant.idDeveloper, idDev));
            // .where(eq(developersTenant.role, "owner"));

        return result;
    }

    async findById(idTenant: string): Promise<TenantRow> {
        const [user] = await this.db
            .select()
            .from(tenants)
            .where(eq(tenants.idTenant, idTenant));
    
        // if (!user) {
        //     throw new NotFoundException(`Tenant ${idTenant} not found.`);
        // }
        return user ?? null;
    }

    async update(idTenant: string, dto: UpdateTenantDto): Promise<TenantRow> {
        await this.findById(idTenant);

        const [updated] = await this.db
            .update(tenants)
            .set({ ...dto, updateDate: new Date() })
            .where(eq(tenants.idTenant, idTenant))
            .returning();

        return updated;
    }
    
    async delete(idTenant: string): Promise<void> {
        await this.db.delete(tenants).where(eq(tenants.idTenant, idTenant));
    }
}
