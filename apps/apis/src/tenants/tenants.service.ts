import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { count, eq } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { NewTenant, Tenant, tenants } from '../tenants/tenants.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { CreateTenantDto } from './create-tenant.dto';
import { UpdateTenantDto } from './update-tenant.dto';

@Injectable()
export class TenantsService {
    constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB) {}

    async create(dto: CreateTenantDto, idUser: string): Promise<Tenant> {
        try {
            const [tenant] = await this.db
                .insert(tenants)
                .values({...dto as NewTenant, idUser})
                .returning();
            return tenant;
        } catch (err: any) {
            throw err;
        }
    }

    async findAll(page = 1, limit = 20, search?: string): Promise<PaginatedResult<Tenant>> {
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

    async findAdminTenant(): Promise<Tenant> {
        const result = await this.db
            .select()
            .from(tenants)
            .where(eq(tenants.name, 'admin-tenant'));

        return result[0];
    }

    async findAllById(idUser: string): Promise<Tenant[]> {
        const result = await this.db
            .select()
            .from(tenants)
            .where(eq(tenants.idUser, idUser));

        return result;
    }

    async findById(idTenant: string): Promise<Tenant> {
        const [user] = await this.db
            .select()
            .from(tenants)
            .where(eq(tenants.idTenant, idTenant));
    
        if (!user) {
            throw new NotFoundException(`Tenant ${idTenant} not found.`);
        }
        return user;
    }

    async update(idTenant: string, dto: UpdateTenantDto): Promise<Tenant> {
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
