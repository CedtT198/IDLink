import { Body, Controller, Param, ParseUUIDPipe, Post, Get, UseGuards } from "@nestjs/common";
import { HydraIntrospectionGuard } from "../../auth/guards/hydra-introspection.guard";
import { RolesGuard } from "../../auth/guards/roles.guard";
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { EmailTemplate } from "./email-template.schema";
import { UpsertEmailTemplateDto } from "./upsert-email-template.dto";
import { type AuthenticatedActor, CurrentActor } from "../../auth/decorator/current-actor.decorator";
import { toApiResponse } from "../../utils/serialize-dates.util";
import { EmailTemplateService } from "./email-template.service";

@ApiTags('Email Template')
@UseGuards(HydraIntrospectionGuard, RolesGuard)
// @Roles('owner', 'developer')
@Controller('email-template')
export class EmailTemplateController {
    constructor(private readonly emailTemplateService: EmailTemplateService) {}

    @Post(':id')
    @ApiOperation({ summary: 'Create or Update the email template design' })
    upsert(@Param('id', ParseUUIDPipe) idTenant: string, @Body() dto: UpsertEmailTemplateDto, @CurrentActor() actor: AuthenticatedActor): Promise<EmailTemplate> {
        console.log(`UPSERT EMAIL-TEMPLATE-DESIGN CALLED. ID Tenant: ${idTenant}`);
        const result = this.emailTemplateService.upsert(idTenant, dto, actor);
        return toApiResponse<Promise<EmailTemplate>>(result)
    }
    
    @Get(':id')
    @ApiOperation({ summary: "Get email template design by ID tenant" })
    findByTenant(@Param('id', ParseUUIDPipe) idTenant: string): Promise<EmailTemplate> {
        console.log(`FIND BY TENANT CALLED. ID Tenant: ${idTenant}`);
        const result = this.emailTemplateService.findByTenant(idTenant);
        return toApiResponse<Promise<EmailTemplate>>(result)
    }
}