import { Inject, Injectable, InternalServerErrorException, NotFoundException } from "@nestjs/common";
import { DRIZZLE, type DrizzleDB } from "../../database/database.module";
import { eq } from 'drizzle-orm';
import { AuthenticatedActor } from "../../auth/decorator/current-actor.decorator";
import { LogsService } from "../../logs/logs.service";
import { EmailTemplateRow, emailTemplates } from "./email-template.schema";
import { UpsertEmailTemplateDto } from "./upsert-email-template.dto";

@Injectable()
export class EmailTemplateService {
    constructor(
        @Inject(DRIZZLE) private readonly db: DrizzleDB,
        private readonly logsService: LogsService
    ) {}

    async upsert(idTenant: string, data: UpsertEmailTemplateDto, actor: AuthenticatedActor): Promise<EmailTemplateRow> {
        const existing = await this.db
        .select()
        .from(emailTemplates)
        .where(eq(emailTemplates.idTenant, idTenant))
        .limit(1);
        
        try {
            if (existing.length > 0) {
                const [updated] = await this.db
                    .update(emailTemplates)
                    .set({
                        colors: data.colors,
                        fonts: data.fonts,
                        borders: data.borders,
                    })
                    .where(eq(emailTemplates.idTenant, idTenant))
                    .returning();

                // LOGS
                await this.logsService.record({
                    status: 'SUCCESS',
                    type: 'API_OPERATION',
                    description: `Updating end-user email template design`,
                    entityType: 'email template',
                    idTenant: idTenant,
                    entityId: existing[0].idEmailTemplate,
                    actorType: actor.type,
                    actorId: actor.id,
                });

                return updated;
            }

            const [created] = await this.db
                .insert(emailTemplates)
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
                description: `New end-user email template`,
                entityType: 'email-template',
                idTenant: idTenant,
                entityId: existing[0].idEmailTemplate,
                actorType: actor.type,
                actorId: actor.id,
            });

            return created;
        } catch (err: any) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'API_OPERATION',
                description: `Failed to create/update email template`,
                entityType: 'email-template',
                idTenant: idTenant,
                entityId: existing[0].idEmailTemplate,
                actorType: actor.type,
                actorId: actor.id,
                metadata: { error: err.message },
            });

            console.error('Failed to create/update the email template', err);
            throw new InternalServerErrorException('Unable to create/update the email template.');
        }
    }

    async findByTenant(idTenant: string): Promise<EmailTemplateRow> {
        const [design] = await this.db
            .select()
            .from(emailTemplates)
            .where(eq(emailTemplates.idTenant, idTenant))

        if (!design) {
            throw new NotFoundException(`Email template for tenant ${idTenant} not found`,);
        }

        return design;
    }
}