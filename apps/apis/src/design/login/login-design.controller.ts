import { Body, Controller, Param, ParseUUIDPipe, Post, Get, UseGuards, UsePipes } from "@nestjs/common";
import { HydraIntrospectionGuard } from "../../auth/guards/hydra-introspection.guard";
import { ApiOperation, ApiTags, ApiParam } from '@nestjs/swagger';
import { LoginDesignService } from "./login-design.service";
import { LoginDesign } from "./login-design.schema";
import { UpsertLoginDesignDto } from "./upsert-login-design.dto";
import { type AuthenticatedActor, CurrentActor } from "../../auth/decorator/current-actor.decorator";
import { toApiResponse } from "../../utils/serialize-dates.util";
import { SkipTenantCheck, TenantGuard, TenantSource } from "../../auth/guards/tenant.guard";
import { CurrentTenant } from "../../auth/decorator/current-tenant.decorator";

@ApiTags('Login Design')
@Controller('login-design')
export class LoginDesignController {
    constructor(private readonly loginDesignService: LoginDesignService) {}

    @Post(':id')
    @UseGuards(HydraIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'param', key: 'id' })
    @ApiParam({ name: 'id', description: 'Tenant ID', type: String })
    @ApiOperation({ summary: 'Create or Update the end-user login design ' })
    upsert(
        @CurrentTenant() idTenant: string,
        @Body() dto: UpsertLoginDesignDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<LoginDesign> {
        console.log(`UPSERT LOGIN-DESIGN CALLED. ID Tenant: ${idTenant}`);
        const result = this.loginDesignService.upsert(idTenant, dto, actor);
        return toApiResponse<Promise<LoginDesign>>(result)
    }
    
    @Get(':id')
    @SkipTenantCheck()
    @ApiOperation({ summary: "Get login design by ID tenant" })
    findByTenant(@Param('id', ParseUUIDPipe) idTenant: string): Promise<LoginDesign> {
        console.log(`FIND BY TENANT CALLED. ID Tenant: ${idTenant}`);
        const result = this.loginDesignService.findByTenant(idTenant);
        console.log(result);
        return toApiResponse<Promise<LoginDesign>>(result)
    }
}