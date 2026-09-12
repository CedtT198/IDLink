import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { count, eq, and } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { NewTenantRow, TenantRow, tenants } from '../tenants/tenants.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { CreateTenantDto } from './create-tenant.dto';
import { UpdateTenantDto } from './update-tenant.dto';
import { environment, EnvironmentRow } from './environment.schema';

@Injectable()
export class TenantsService {
    constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB) {}

    async getCurrent(idUser: string): Promise<TenantRow> {
        const [tenant] = await this.db
            .select()
            .from(tenants)
            .where(and(eq(tenants.idUser, idUser), eq(tenants.isCurrent, true)));

        if (!tenant) {
            throw new NotFoundException(`No current tenant found for user ${idUser}.`);
        }
        return tenant;
    }

    async setCurrent(idTenant: string, idUser: string): Promise<TenantRow> {
        // check if tenant is really for this User
        const [tenant] = await this.db
            .select()
            .from(tenants)
            .where(and(eq(tenants.idTenant, idTenant), eq(tenants.idUser, idUser)));

        if (!tenant) {
            throw new NotFoundException(`Tenant ${idTenant} not found for user ${idUser}.`);
        }

        return this.db.transaction(async (tx) => {
            // Set all tenants isCurrent columns to false
            await tx
                .update(tenants)
                .set({ isCurrent: false })
                .where(eq(tenants.idUser, idUser));

            // Set the targeted one to true
            const [updated] = await tx
                .update(tenants)
                .set({ isCurrent: true, updateDate: new Date() })
                .where(and(eq(tenants.idTenant, idTenant), eq(tenants.idUser, idUser)))
                .returning();

            return updated;
        });
    }

    async create(dto: CreateTenantDto, idUser: string): Promise<TenantRow> {
        try {
            const [tenant] = await this.db
                .insert(tenants)
                .values({...dto as NewTenantRow, idUser})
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

    async findAllForUser(idUser: string): Promise<TenantRow[]> {
        const result = await this.db
            .select()
            .from(tenants)
            .where(eq(tenants.idUser, idUser));

        return result;
    }

    async findById(idTenant: string): Promise<TenantRow> {
        const [user] = await this.db
            .select()
            .from(tenants)
            .where(eq(tenants.idTenant, idTenant));
    
        if (!user) {
            throw new NotFoundException(`Tenant ${idTenant} not found.`);
        }
        return user;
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
