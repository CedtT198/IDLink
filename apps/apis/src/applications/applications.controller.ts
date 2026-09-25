import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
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
    @ApiOperation({ summary: 'Get all applications with paginated results' })
    findAll(
        @CurrentTenant() idTenant: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string
    ): Promise<PaginatedResult<Application>> {
        const results = this.applicationsService.findAllByIdTenant(
            idTenant, 
            page ? parseInt(page, 10) : 1,
            limit ? parseInt(limit, 10) : 20,
        );  
        return toApiResponse<Promise<PaginatedResult<Application>>>(results);
    }
    
    @Get('types')
    @SkipTenantCheck()
    @ApiOperation({ summary: 'Get all application types' })
    findAllTypes(): Promise<ApplicationType[]> {
        const results = this.appTypeService.findAll();
        return toApiResponse<Promise<ApplicationType[]>>(results);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get application by ID' })
    findById(@Param('id', ParseUUIDPipe) idApp: string): Promise<Application> {
        const result = this.applicationsService.findById(idApp);
        return toApiResponse<Promise<Application>>(result);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Edit one application by his ID' })
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateApplicationDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<Application> {
        const result = this.applicationsService.update(id, dto, actor);
        return toApiResponse<Promise<Application>>(result);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete one application by his ID' })
    delete(@Param('id', ParseUUIDPipe) id: string, @CurrentActor() actor: AuthenticatedActor): Promise<void> {
        return this.applicationsService.delete(id, actor);
    }
}