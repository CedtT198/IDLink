import { Body, Controller, Post, Get, UseGuards } from "@nestjs/common";
import { ApiOperation, ApiTags, ApiParam } from '@nestjs/swagger';
import { EmailTemplate } from "./email-template.schema";
import { UpsertEmailTemplateDto } from "./upsert-email-template.dto";
import { type AuthenticatedActor, CurrentActor } from "../../auth/decorator/current-actor.decorator";
import { toApiResponse } from "../../utils/serialize-dates.util";
import { EmailTemplateService } from "./email-template.service";
import { TenantGuard, TenantSource } from "../../auth/guards/tenant.guard";
import { CurrentTenant } from "../../auth/decorator/current-tenant.decorator";
import { HydraDeveloperIntrospectionGuard } from "../../auth/guards/hydra-developer-introspection.guard";
import { RateLimit } from "../../utils/security/rate-limit";

@ApiTags('Email Template')
@Controller('email-template')
export class EmailTemplateController {
    constructor(private readonly emailTemplateService: EmailTemplateService) {}

    @Post(':id')
    @RateLimit('WRITE')
    @UseGuards(HydraDeveloperIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'param', key: 'id' })
    @ApiParam({ name: 'id', description: 'Tenant ID', type: String })
    @ApiOperation({ summary: 'Create or Update the email template design' })
    upsert(
        @CurrentTenant() idTenant: string,
        @Body() dto: UpsertEmailTemplateDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<EmailTemplate> {
        console.log(`UPSERT EMAIL-TEMPLATE-DESIGN CALLED. ID Tenant: ${idTenant}`);
        const result = this.emailTemplateService.upsert(idTenant, dto, actor);
        return toApiResponse<Promise<EmailTemplate>>(result)
    }
    
    @Get(':id')
    @RateLimit('READ')
    @UseGuards(HydraDeveloperIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'param', key: 'id' })
    @ApiParam({ name: 'id', description: 'Tenant ID', type: String })
    @ApiOperation({ summary: "Get email template design by ID tenant" })
    findByTenant(@CurrentTenant() idTenant: string  ): Promise<EmailTemplate> {
        console.log(`FIND BY TENANT CALLED. ID Tenant: ${idTenant}`);
        const result = this.emailTemplateService.findByTenant(idTenant);
        return toApiResponse<Promise<EmailTemplate>>(result)
    }
}