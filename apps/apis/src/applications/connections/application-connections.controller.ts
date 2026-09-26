import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApplicationConnectionsService, type CreateApplicationConnectionDto, type UpdateApplicationConnectionDto } from './application-connections.service';
import { ApplicationConnectionRow } from './application-connections.schema';
import { toApiResponse } from '../../utils/serialize-dates.util';
import { HydraIntrospectionGuard } from '../../auth/guards/hydra-introspection.guard';
import { type AuthenticatedActor, CurrentActor } from '../../auth/decorator/current-actor.decorator';
import { ApplicationsService } from '../applications.service';

@ApiTags('Application connections')
@Controller('application-connections')
export class ApplicationConnectionsController {
    constructor(
        private readonly applicationConnectionsService: ApplicationConnectionsService,
        private readonly appService: ApplicationsService,
    ) {}

    @Get('application/:idApplication')
    @UseGuards(HydraIntrospectionGuard)
    @ApiOperation({ summary: 'Get all application connections by application ID' })
    async findAllByIdApplication(
        @Param('idApplication', ParseUUIDPipe) idApplication: string,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<ApplicationConnectionRow[]> {
        await this.appService.assertOwnedByActor(idApplication, actor);
        const result = this.applicationConnectionsService.findAllByIdApplication(idApplication);
        return toApiResponse<Promise<ApplicationConnectionRow[]>>(result);
    }

    @Post()
    @UseGuards(HydraIntrospectionGuard)
    @ApiOperation({ summary: 'Create an application connection' })
    async create(
        @Body() dto: CreateApplicationConnectionDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<ApplicationConnectionRow> {
        await this.appService.assertOwnedByActor(dto.idApplication, actor);
        const result = this.applicationConnectionsService.create(dto, actor);
        return toApiResponse<Promise<ApplicationConnectionRow>>(result);
    }

    @Patch(':idApplication/:idExternalProviders')
    @UseGuards(HydraIntrospectionGuard)
    @ApiOperation({ summary: 'Update an application connection' })
    async update(
        @Param('idApplication', ParseUUIDPipe) idApplication: string,
        @Param('idExternalProviders', ParseUUIDPipe) idExternalProviders: string,
        @Body() dto: UpdateApplicationConnectionDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<ApplicationConnectionRow> {
        await this.appService.assertOwnedByActor(idApplication, actor);
        const result = this.applicationConnectionsService.update(idApplication, idExternalProviders, dto, actor);
        return toApiResponse<Promise<ApplicationConnectionRow>>(result);
    }
}
