import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApplicationConnectionsService, type CreateApplicationConnectionDto, type UpdateApplicationConnectionDto } from './application-connections.service';
import { ApplicationConnectionRow } from './application-connections.schema';
import { toApiResponse } from '../../utils/serialize-dates.util';
import { HydraIntrospectionGuard } from '../../auth/guards/hydra-introspection.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { type AuthenticatedActor, CurrentActor } from '../../auth/decorator/current-actor.decorator';

@ApiTags('Application connections')
@UseGuards(HydraIntrospectionGuard, RolesGuard)
@Controller('application-connections')
export class ApplicationConnectionsController {
    constructor(private readonly applicationConnectionsService: ApplicationConnectionsService) {}

    @Get('application/:idApplication')
    @ApiOperation({ summary: 'Get all application connections by application ID' })
    findAllByIdApplication(@Param('idApplication', ParseUUIDPipe) idApplication: string): Promise<ApplicationConnectionRow[]> {
        const result = this.applicationConnectionsService.findAllByIdApplication(idApplication);
        return toApiResponse<Promise<ApplicationConnectionRow[]>>(result);
    }

    @Post()
    @ApiOperation({ summary: 'Create an application connection' })
    create(@Body() dto: CreateApplicationConnectionDto, @CurrentActor() actor: AuthenticatedActor): Promise<ApplicationConnectionRow> {
        const result = this.applicationConnectionsService.create(dto, actor);
        return toApiResponse<Promise<ApplicationConnectionRow>>(result);
    }

    @Patch(':idApplication/:idExternalProviders')
    @ApiOperation({ summary: 'Update an application connection' })
    update(
        @Param('idApplication', ParseUUIDPipe) idApplication: string,
        @Param('idExternalProviders', ParseUUIDPipe) idExternalProviders: string,
        @Body() dto: UpdateApplicationConnectionDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<ApplicationConnectionRow> {
        const result = this.applicationConnectionsService.update(idApplication, idExternalProviders, dto, actor);
        return toApiResponse<Promise<ApplicationConnectionRow>>(result);
    }
}
