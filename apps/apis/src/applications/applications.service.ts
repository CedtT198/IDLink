import { Inject, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { count, eq } from 'drizzle-orm';
import { DRIZZLE, type DrizzleDB } from '../database/database.module';
import { NewApplicationRow, ApplicationRow, applications } from '../applications/applications.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { HydraAdminService } from '../hydra/hydra-admin.service';
import * as bcrypt from 'bcrypt';

export interface CreateApplicationResult {
    application: ApplicationRow;
    clientSecret: string;
}

@Injectable()
export class ApplicationsService {
    constructor(@Inject(DRIZZLE) private readonly db: DrizzleDB, private readonly hydraService: HydraAdminService) {}

  // tsy azoko
  // isRedirectUriAllowed(app: { domain: string | null }, redirectUri: string): boolean {
  //   if (!app.domain) return false;
  //   try {
  //     const allowedOrigin = new URL(app.domain).origin;
  //     const requestedOrigin = new URL(redirectUri).origin;
  //     return allowedOrigin === requestedOrigin;
  //   } catch {
  //     return false; // URL malformée = refusé par défaut
  //   }
  // }

  // dont need anymore because of hydra
  // async verifyClientSecret(clientId: string, clientSecret: string,): Promise<Application> {
  //   const [app] = await this.db
  //     .select()
  //     .from(applications)
  //     .where(eq(applications.clientId, clientId));

  //   if (!app) {
  //     await hashPassword(clientSecret);
  //     throw new UnauthorizedException('Invalid client');
  //   }

  //   const isValid = await verifyPassword(app.clientSecret, clientSecret);
  //   if (!isValid) {
  //     throw new UnauthorizedException('Invalid client');
  //   }
  //   return app;
  // }
    async validateApp(clientId: string): Promise<ApplicationRow> {
        const app = await this.findByClientId(clientId);

        if (!app) {
            throw new NotFoundException('Unknown client_id');
        }

        return app;
    }

    async validateAppCredentials(clientId: string, clientSecret: string): Promise<ApplicationRow> {
        const app = await this.findByClientId(clientId);

        if (!app) {
            throw new UnauthorizedException('Invalid Oauth credentials. This application doesn\'t exist.');
        }

        const isValid = await bcrypt.compare(clientSecret, app.clientSecret);
            if (!isValid) {
            throw new UnauthorizedException('Invalid Oauth credentials. This application doesn\'t exist.');
        }

        return app;
    }

    async create(dto: CreateApplicationDto): Promise<CreateApplicationResult> {
        const hydraClient = await this.hydraService.createOAuthClient({
            clientName: dto.name,
            redirectUris: dto.redirectUris,
        });

        const clientId = hydraClient.client_id!;
        const rawClientSecret = hydraClient.client_secret!;
        const hashedClientSecret = await bcrypt.hash(rawClientSecret, 10);

        try {
            const[application] = await this.db
                .insert(applications)
                // .values({...dto as NewApplication, clientId})
                .values({...dto as NewApplicationRow, clientId, clientSecret: hashedClientSecret})
                .returning();
                
            // return application;
            return {
                application,
                clientSecret: rawClientSecret
            };
        } catch (err: any) {
            throw err;
        }
    }

    async findAll(page = 1, limit = 20): Promise<PaginatedResult<ApplicationRow>> {
        const safeLimit = Math.min(limit, 100);
        const offset = (page - 1) * safeLimit;

        const [items, totalResult] = await Promise.all([
            this.db.select().from(applications).limit(safeLimit).offset(offset),
            this.db.select({ total: count() }).from(applications),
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

    async findAllByIdTenant(idTenant: string): Promise<ApplicationRow[]> {
        const result = await this.db
            .select()
            .from(applications)
            .where(eq(applications.idTenant, idTenant));

        return result;
    }

    async findByClientId(clientId: string): Promise<ApplicationRow> {
        const [application] = await this.db
            .select()
            .from(applications)
            .where(eq(applications.clientId, clientId));

        if (!application) {
            throw new NotFoundException(`Application with client ID: \'${clientId}\' not found.`);
        }
        return application;
    }

    async findById(idApp: string): Promise<ApplicationRow> {
        const [application] = await this.db
            .select()
            .from(applications)
            .where(eq(applications.idApplication, idApp));

        // if (!application) {
        //     throw new NotFoundException(`Application ${idApp} not found.`);
        // }
        return application ?? null;
    }

    async update(idApplication: string, dto: UpdateApplicationDto): Promise<ApplicationRow> {
        await this.findById(idApplication);

        const [updated] = await this.db
            .update(applications)
            .set({ ...dto, updateDate: new Date() })
            .where(eq(applications.idApplication, idApplication))
            .returning();

        return updated;
    }
    
    async delete(idApplication: string): Promise<void> {
        await this.db.delete(applications).where(eq(applications.idApplication, idApplication));
    }
}
