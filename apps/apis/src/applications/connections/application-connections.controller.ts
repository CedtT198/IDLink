import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApplicationConnectionsService } from './application-connections.service';
import { ApplicationConnection, ApplicationConnectionWithProvider } from './application-connections.schema';
import { toApiResponse } from '../../utils/serialize-dates.util';
import { HydraIntrospectionGuard } from '../../auth/guards/hydra-introspection.guard';
import { type AuthenticatedActor, CurrentActor } from '../../auth/decorator/current-actor.decorator';
import { ApplicationsService } from '../applications.service';
import { CreateApplicationConnectionDto } from './dto/create-application-connections.dto';

@ApiTags('Application connections')
@Controller('application')
export class ApplicationConnectionsController {
    constructor(
        private readonly applicationConnectionsService: ApplicationConnectionsService,
        private readonly appService: ApplicationsService
    ) {}

    @Get('connections/:idApplication')
    @UseGuards(HydraIntrospectionGuard)
    @ApiOperation({ summary: 'Get all application connections by application ID' })
    async findAllByIdApplication(
        @Param('idApplication', ParseUUIDPipe) idApplication: string,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<ApplicationConnectionWithProvider[]> {
        await this.appService.assertOwnedByActor(idApplication, actor);
        const result = this.applicationConnectionsService.findAllByIdApplication(idApplication);
        return toApiResponse<Promise<ApplicationConnectionWithProvider[]>>(result);
    }

    @Post('connections')
    @UseGuards(HydraIntrospectionGuard)
    @ApiOperation({ summary: 'Create an application connection' })
    async create(
        @Body() dto: CreateApplicationConnectionDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<ApplicationConnection> {
        const idTenant = await this.appService.assertOwnedByActor(dto.idApplication, actor);
        const result = this.applicationConnectionsService.create(dto, idTenant,  actor);
        return toApiResponse<Promise<ApplicationConnection>>(result);
    }
    
    @Delete('connections/:idApplication/:idExternalProviders')
    @UseGuards(HydraIntrospectionGuard)
    @ApiOperation({ summary: 'Delete an application connection' })
    async delete(
        @Param('idApplication', ParseUUIDPipe) idApplication: string,
        @Param('idExternalProviders', ParseUUIDPipe) idExternalProviders: string,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<void> {
        const idTenant = await this.appService.assertOwnedByActor(idApplication, actor);
        await this.applicationConnectionsService.delete(idApplication, idExternalProviders, idTenant, actor);
    }
}
