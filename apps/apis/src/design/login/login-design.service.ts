import { Inject, Injectable, InternalServerErrorException, NotFoundException } from "@nestjs/common";
import { DRIZZLE, type DrizzleDB } from "../../database/database.module";
import { LoginDesignRow, loginDesigns } from "./login-design.schema";
import { UpsertLoginDesignDto } from "./upsert-login-design.dto";
import { eq } from 'drizzle-orm';
import { AuthenticatedActor } from "../../auth/decorator/current-actor.decorator";
import { LogsService } from "../../logs/logs.service";

@Injectable()
export class LoginDesignService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        private readonly logsService: LogsService
    ) {}

    async upsert(idTenant: string, data: UpsertLoginDesignDto, actor: AuthenticatedActor): Promise<LoginDesignRow> {
        const existing = await this.db
        .select()
        .from(loginDesigns)
        .where(eq(loginDesigns.idTenant, idTenant))
        .limit(1);
        
        try {
            if (existing.length > 0) {
                const [updated] = await this.db
                    .update(loginDesigns)
                    .set({
                        colors: data.colors,
                        fonts: data.fonts,
                        borders: data.borders,
                    })
                    .where(eq(loginDesigns.idTenant, idTenant))
                    .returning();

                // LOGS
                await this.logsService.record({
                    status: 'SUCCESS',
                    type: 'API_OPERATION',
                    description: `Updating end-user login design`,
                    entityType: 'login-design',
                    idTenant: idTenant,
                    entityId: existing[0].idLoginDesign,
                    actorType: actor.type,
                    actorId: actor.id,
                });

                return updated;
            }

            const [created] = await this.db
                .insert(loginDesigns)
                .values({
                    idTenant,
                    colors: data.colors,
                    fonts: data.fonts,
                    borders: data.borders,
                })
                .returning();

            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'API_OPERATION',
                description: `New end-user login design`,
                entityType: 'login-design',
                idTenant: idTenant,
                entityId: existing[0].idLoginDesign,
                actorType: actor.type,
                actorId: actor.id,
            });

            return created;
        } catch (err: any) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to create/update login design`,
                entityType: 'login-design',
                idTenant: idTenant,
                entityId: existing[0].idLoginDesign,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message },
            });

            console.error('Failed to create/update the login design', err);
            throw new InternalServerErrorException('Unable to create/update the design.');
        }
    }

    async findByTenant(idTenant: string): Promise<LoginDesignRow> {
        const [design] = await this.db
            .select()
            .from(loginDesigns)
            .where(eq(loginDesigns.idTenant, idTenant))

        // if (!design) {
        //     console.log(`Login design for tenant ${idTenant} not found`);
        // }

        return design;
    }
}