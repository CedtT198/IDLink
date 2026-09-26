import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags, ApiParam } from '@nestjs/swagger';
import { ApplicationsService, CreateApplicationResult } from "./applications.service";
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { HydraIntrospectionGuard } from '../auth/guards/hydra-introspection.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { ApplicationTypeService } from './type/application-type.service';
import { Application } from './applications.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { ApplicationType } from './type/application-type.schema';
import { toApiResponse } from '../utils/serialize-dates.util';
import { type AuthenticatedActor, CurrentActor } from '../auth/decorator/current-actor.decorator';
import { SkipTenantCheck, TenantGuard, TenantSource } from '../auth/guards/tenant.guard';
import { CurrentTenant } from '../auth/decorator/current-tenant.decorator';

@ApiTags('Applications')
@UseGuards(HydraIntrospectionGuard, RolesGuard)
@Controller('applications')
export class ApplicationsController{
    constructor(
        private readonly applicationsService: ApplicationsService,
        private readonly appTypeService: ApplicationTypeService
    ) {}

    @Post()
    @UseGuards(HydraIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'body', key: 'idTenant' })
    @ApiOperation({ summary: 'Create an application' })
    async create(
        @Body() dto: CreateApplicationDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<CreateApplicationResult> {
        return await this.applicationsService.create(dto, actor);
    }

    @Get()
    @UseGuards(HydraIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'body', key: 'idTenant' })
    // @ApiParam({ name: 'idTenant', description: 'Tenant ID', type: String })
    @ApiOperation({ summary: 'Get all applications in a give tenant' })
    async findAll(@CurrentTenant() idTenant: string,): Promise<PaginatedResult<Application>> {
        const results = await this.applicationsService.findAllByIdTenant(idTenant);  
        return toApiResponse<Promise<PaginatedResult<Application>>>(results);
    }
    
    @Get('types')
    @SkipTenantCheck()
    @ApiOperation({ summary: 'Get all application types' })
    async findAllTypes(): Promise<ApplicationType[]> {
        const results = await this.appTypeService.findAll();
        return toApiResponse<Promise<ApplicationType[]>>(results);
    }

    @Get(':id')
    @UseGuards(HydraIntrospectionGuard)
    @ApiOperation({ summary: 'Get application by ID' })
    async findById(
        @Param('id', ParseUUIDPipe) idApp: string,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<Application> {
        const result = await this.applicationsService.findByIdForActor(idApp, actor);
        return toApiResponse<Promise<Application>>(result);
    }

    @Patch(':id')
    @UseGuards(HydraIntrospectionGuard)
    @ApiOperation({ summary: 'Edit one application by his ID' })
    async update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateApplicationDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<Application> {
        const result = await this.applicationsService.updateForActor(id, dto, actor);
        return toApiResponse<Promise<Application>>(result);
    }

    @Delete(':id')
    @UseGuards(HydraIntrospectionGuard)
    @ApiOperation({ summary: 'Delete one application by his ID' })
    async delete(@Param('id', ParseUUIDPipe) id: string, @CurrentActor() actor: AuthenticatedActor): Promise<void> {
        return await this.applicationsService.deleteForActor(id, actor);
    }
}