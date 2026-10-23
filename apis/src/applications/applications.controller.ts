import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags, ApiParam } from '@nestjs/swagger';
import { ApplicationsService, CreateApplicationResult } from "./applications.service";
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { ApplicationTypeService } from './type/application-type.service';
import { Application, ApplicationWithType } from './applications.schema';
import { ApplicationType } from './type/application-type.schema';
import { toApiResponse } from '../utils/serialize-dates.util';
import { type AuthenticatedActor, CurrentActor } from '../auth/decorator/current-actor.decorator';
import { SkipTenantCheck, TenantGuard, TenantSource } from '../auth/guards/tenant.guard';
import { CurrentTenant } from '../auth/decorator/current-tenant.decorator';
import { HydraDeveloperIntrospectionGuard } from '../auth/guards/hydra-developer-introspection.guard';
import { RateLimit } from '../utils/security/rate-limit';

@ApiTags('Applications')
@Controller('applications')
export class ApplicationsController{
    constructor(
        private readonly applicationsService: ApplicationsService,
        private readonly appTypeService: ApplicationTypeService
    ) {}

    @Post()
    @RateLimit('CREATE')
    @UseGuards(HydraDeveloperIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'body', key: 'idTenant' })
    @ApiOperation({ summary: 'Create an application' })
    async create(
        @Body() dto: CreateApplicationDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<CreateApplicationResult> {
        return await this.applicationsService.create(dto, actor);
    }

    @Get()
    @RateLimit('READ')
    @UseGuards(HydraDeveloperIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'body', key: 'idTenant' })
    @ApiOperation({ summary: 'Get all applications in a give tenant' })
    async findAll(@CurrentTenant() idTenant: string): Promise<ApplicationWithType[]> {
        const results = await this.applicationsService.findAllByIdTenant(idTenant);  
        return toApiResponse<ApplicationWithType[]>(results);
    }
    
    @Get('types')
    @RateLimit('READ')
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @SkipTenantCheck()
    @ApiOperation({ summary: 'Get all application types' })
    async findAllTypes(): Promise<ApplicationType[]> {
        const results = await this.appTypeService.findAll();
        return toApiResponse<Promise<ApplicationType[]>>(results);
    }

    @Get(':id')
    @RateLimit('READ')
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @SkipTenantCheck()
    @ApiOperation({ summary: 'Get application by ID only in a tenant' })
    async findById(
        @Param('id', ParseUUIDPipe) idApp: string,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<Application> {
        const result = await this.applicationsService.findByIdForActor(idApp, actor);
        return toApiResponse<Promise<Application>>(result);
    }
    
    @Get('public/:id')
    @RateLimit('PUBLIC_READ')
    @SkipTenantCheck()
    @ApiOperation({ summary: 'Get application by ID (public)' })
    async publicFindById(@Param('id', ParseUUIDPipe) idApp: string): Promise<Application> {
        console.log('PUBLIC FIND BY ID CALLED');
        const result = await this.applicationsService.findById(idApp);
        return toApiResponse<Promise<Application>>(result);
    }

    @Patch(':id')
    @RateLimit('WRITE')
    @UseGuards(HydraDeveloperIntrospectionGuard)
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
    @RateLimit('DELETE')
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @ApiOperation({ summary: 'Delete one application by his ID' })
    async delete(@Param('id', ParseUUIDPipe) id: string, @CurrentActor() actor: AuthenticatedActor): Promise<void> {
        return await this.applicationsService.deleteForActor(id, actor);
    }
}