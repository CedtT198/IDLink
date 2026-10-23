import { ForbiddenException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { count, eq, and, inArray, ilike, sql, desc, SQL, or } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { NewTenantRow, TenantRow, tenants, TenantWithEnvironmentRow } from '../tenants/tenants.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { environment, EnvironmentRow } from './env/environment.schema';
import { developersTenant } from '../tenant-developers/developers-tenant.schema';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { LogsService } from '../logs/logs.service';
import { AuthenticatedActor } from '../auth/decorator/current-actor.decorator';
import { DevelopersTenantService } from '../tenant-developers/developers-tenant.service';

@Injectable()
export class TenantsService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        private readonly logsService: LogsService,
        private readonly devTenantService: DevelopersTenantService
    ) {}


    async findAllForActor(actor: AuthenticatedActor, page = 1, limit = 20, search?: string) {
        if (actor.type !== 'developer') {
            throw new ForbiddenException('Only developers can list tenants.');
        }
 
        const tenantIds = await this.devTenantService.findTenantIdsByDeveloper(actor.id);
        if (tenantIds.length === 0) {
            return { items: [], page, limit, total: 0 };
        }
 
        const offset = (page - 1) * limit;
        const conditions = search
            ? and(inArray(tenants.idTenant, tenantIds), ilike(tenants.name, `%${search}%`))
            : inArray(tenants.idTenant, tenantIds);
 
        const items = await this.db.select().from(tenants).where(conditions).limit(limit).offset(offset);
        const [{ count }] = await this.db.select({ count: sql<number>`count(*)` }).from(tenants).where(conditions);
 
        return { items, page, limit, total: Number(count) };
    }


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
                useMfaMail: tenants.useMfaMail,
                useMfaPhoneMessage: tenants.useMfaPhoneMessage,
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
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to switch active tenant: tenant ${idTenant} not linked to developer`,
                entityType: 'tenants',
                entityId: idTenant,
                actorType: 'developer',
                actorId: idDev,
            });
            throw new NotFoundException(`Tenant ${idTenant} not found for developer ${idDev}.`);
        }

        try {
            const updated = await this.db.transaction(async (tx) => {
                await tx.update(tenants)
                    .set({ isCurrent: false })
                    .where(inArray(
                        tenants.idTenant,
                        tx.select({ idTenant: developersTenant.idTenant })
                            .from(developersTenant)
                            .where(eq(developersTenant.idDeveloper, idDev)),
                    ));

                const [result] = await tx
                    .update(tenants)
                    .set({ isCurrent: true, updateDate: new Date() })
                    .where(eq(tenants.idTenant, idTenant))
                    .returning();

                return result;
            });

            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Switched active tenant to "${updated.name}"`,
                entityType: 'tenants',
                entityId: updated.idTenant,
                idTenant: updated.idTenant,
                actorType: 'developer',
                actorId: idDev,
            });
            return updated;
        }
        catch (err: any) {
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to switch active tenant to ${idTenant}`,
                entityType: 'tenants',
                entityId: idTenant,
                actorType: 'developer',
                actorId: idDev,
                metadata: { error: err.message },
            });
            throw err;
        }
    }


    async create(dto: CreateTenantDto): Promise<TenantRow> {
        try {
            const [tenant] = await this.db
                .insert(tenants)
                .values(dto as NewTenantRow)
                .returning();

            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Created tenant "${tenant.name}"`,
                entityType: 'tenants',
                entityId: tenant.idTenant,
                idTenant: tenant.idTenant,
                actorType: 'developer',
                actorId: dto.idDev,
            });
            return tenant;
        }
        catch (err: any) {
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to create tenant "${dto.name}"`,
                entityType: 'tenants',
                actorType: 'developer',
                actorId: dto.idDev,
                metadata: { error: err.message, code: err.code },
            });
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


    async findAllDevTenants(idDev: string, search?: string): Promise<TenantWithEnvironmentRow[]> {
        const filters: SQL[] = [eq(developersTenant.idDeveloper, idDev)];
        
        const term = search?.trim();
        if (term) {
            const pattern = `%${term.replace(/[\\%_]/g, '\\$&')}%`;
            filters.push(or(ilike(tenants.name, pattern), ilike(tenants.friendlyName, pattern))!);
        }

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
                useMfaMail: tenants.useMfaMail,
                useMfaPhoneMessage: tenants.useMfaPhoneMessage,
                lastUse: tenants.lastUse,
                environment: {
                    idEnvironment: environment.idEnvironment,
                    name: environment.name,
                    img: environment.img
                },
            })
            .from(tenants)
            .innerJoin(developersTenant, eq(developersTenant.idTenant, tenants.idTenant))
            .innerJoin(environment, eq(environment.idEnvironment, tenants.idEnvironment))
            .where(and(...filters))
            .orderBy(desc(tenants.creationDate));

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


    async update(idTenant: string, dto: UpdateTenantDto, actor: AuthenticatedActor): Promise<TenantRow> {
       await this.findById(idTenant);

        try {
            const rest = { ...dto };
            
            const [updated] = await this.db
                .update(tenants)
                .set({
                    ...rest,
                    updateDate: new Date(),
                })
                .where(eq(tenants.idTenant, idTenant))
                .returning();
            
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Updated tenant "${updated.name}"`,
                entityType: 'tenants',
                entityId: updated.idTenant,
                idTenant: updated.idTenant,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { changes: dto },
            });

            return updated;
        } catch (err: any) {
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to update tenant ${idTenant}`,
                entityType: 'tenants',
                entityId: idTenant,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message },
            });
            throw err;
        }
    }
    

    async delete(idTenant: string, actor: AuthenticatedActor): Promise<void> {
        const tenant = await this.findById(idTenant);

        try {
            await this.db.delete(tenants).where(eq(tenants.idTenant, idTenant));

            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `Deleted tenant "${tenant?.name ?? idTenant}"`,
                entityType: 'tenants',
                entityId: idTenant,
                actorType: actor.type,
                actorId: actor.id,
            });
        } catch (err: any) {
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to delete tenant ${idTenant}`,
                entityType: 'tenants',
                entityId: idTenant,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message },
            });
            throw err;
        }
    }
}
