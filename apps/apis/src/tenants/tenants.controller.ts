import { Body, Controller, Delete, ForbiddenException, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags, ApiProperty, ApiParam, ApiBody } from '@nestjs/swagger';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { TenantsService } from './tenants.service';
import { Environment } from './env/environment.schema';
import { Tenant, TenantWithEnvironment } from './tenants.schema';
import { Application, ApplicationWithType } from '../applications/applications.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { toApiResponse } from '../utils/serialize-dates.util';
import { IsNotEmpty, IsString } from 'class-validator';
import { ApplicationsService } from '../applications/applications.service';
import { User } from '../users/users.schema';
import { UsersService } from '../users/users.service';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { DevelopersTenantService } from '../tenant-developers/developers-tenant.service';
import { type AuthenticatedActor, CurrentActor } from '../auth/decorator/current-actor.decorator';
import { SkipTenantCheck, TenantGuard, TenantSource } from '../auth/guards/tenant.guard';
import { CurrentTenant } from '../auth/decorator/current-tenant.decorator';
import { HydraDeveloperIntrospectionGuard } from '../auth/guards/hydra-developer-introspection.guard';

export class SetCurrentTenantDto {
    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    idTenant!: string;

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    idDev!: string;
}


@ApiTags('Tenants')
@Controller('tenants')
export class TenantsController {
    constructor(
        private readonly tenantsService: TenantsService,
        private readonly appService: ApplicationsService,
        private readonly userService: UsersService,
        private readonly devTenantService: DevelopersTenantService,
    ) {}

    @Post()
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @ApiOperation({ summary: 'Create a tenant' })
    async create(
        @Body() dto: CreateTenantDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<Tenant> {
        if (actor.type !== 'developer') throw new ForbiddenException('Only developers can create a tenant.');
        
        const result = await this.tenantsService.create(dto);
        await this.devTenantService.create({idDeveloper: dto.idDev, idTenant: result.idTenant});
        await this.setCurrentTenant(result.idTenant, actor);

        return toApiResponse<Promise<Tenant>>(result)
    }

    @Get()
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @ApiOperation({ summary: 'Get tenants with paginated results' })
    async findAll(
        @CurrentActor() actor: AuthenticatedActor,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('search') search?: string
    ): Promise<PaginatedResult<Tenant>> {
        const results = await this.tenantsService.findAllForActor(
            actor,
            page ? parseInt(page, 10) : 1,
            limit ? parseInt(limit, 10) : 20,
            search,
        );
        return toApiResponse<Promise<PaginatedResult<Tenant>>>(results);
    }
    
    @Get(':id/applications')
    @UseGuards(HydraDeveloperIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'param', key: 'id' })
    @ApiParam({ name: 'id', description: 'Tenant ID', type: String })
    @ApiOperation({ summary: 'Get all applications in a Tenant by his ID' })
    async findAllApplications(@CurrentTenant() idTenant: string): Promise<ApplicationWithType[]> {
        const results = await this.appService.findAllByIdTenant(idTenant);
        return toApiResponse<Promise<ApplicationWithType[]>>(results);
    }
    
    // DUPLICATE FUNCTION, EXACTLY THE SAME AS  USER.CONTROLLER.FINDALL()
    @Get(':id/users')
    @UseGuards(HydraDeveloperIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'param', key: 'id' })
    @ApiParam({ name: 'id', description: 'Tenant ID', type: String })
    @ApiOperation({ summary: 'Get all users in a Tenant by his ID' })
    async findAllUsers(@CurrentTenant() idTenant: string): Promise<User[]> {
        const results = await this.userService.findAllInTenant(idTenant);
        return toApiResponse<Promise<User[]>>(results);
    }
    
    @Post('current')
    @UseGuards(HydraDeveloperIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'body', key: 'idTenant' })
    @ApiBody({ schema: { properties: { idTenant: { type: 'string' } }, required: ['idTenant'] } })
    @ApiOperation({ summary: 'Set new current tenant' })
    async setCurrentTenant(
        @CurrentTenant() idTenant: string,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<Tenant> {
        const result = await this.tenantsService.setCurrent(idTenant, actor.id);
        return toApiResponse<Promise<Tenant>>(result);
    }

    @Get('current/developer/:id')
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @ApiOperation({ summary: 'Get current tenant' })
    async getCurrentTenant(
        @Param('id', ParseUUIDPipe) idDev: string,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<Tenant> {
        if (actor.type !== 'developer' || actor.id !== idDev) {
            throw new ForbiddenException('Cannot read another developer current tenant.');
        }

        const result = await this.tenantsService.getCurrent(idDev);
        return toApiResponse<Promise<Tenant>>(result);
    }

    @Get('developer/:id')
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @ApiOperation({ summary: 'Get all tenants for developer by his ID' })
    async findAllDevTenants(
        @Param('id', ParseUUIDPipe) idDev: string,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<TenantWithEnvironment[]> {
        if (actor.type !== 'developer' || actor.id !== idDev) {
            throw new ForbiddenException('Cannot read another developer current tenant.');
        }

        const results = await this.tenantsService.findAllDevTenants(idDev);
        return toApiResponse<Promise<TenantWithEnvironment[]>>(results);
    }
    
    @Get('environments')
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @SkipTenantCheck()
    @ApiOperation({ summary: 'Get all tenant environments' })
    async findAllEnvironments(): Promise<Environment[]> {
        const results = await this.tenantsService.findAllEnvironment();
        return toApiResponse<Promise<Environment[]>>(results);
    }

    @Get(':id')
    @UseGuards(HydraDeveloperIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'param', key: 'id' })
    @ApiParam({ name: 'id', description: 'Tenant ID', type: String })
    @ApiOperation({ summary: 'Get tenant by his ID' })
    async findById(@CurrentTenant() id: string): Promise<Tenant> {
        const result = await this.tenantsService.findById(id);
        return toApiResponse<Promise<Tenant>>(result);
    }

    @Patch(':id')
    @UseGuards(HydraDeveloperIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'param', key: 'id' })
    @ApiParam({ name: 'id', description: 'Tenant ID', type: String })
    @ApiOperation({ summary: 'Edit one tenant by his ID' })
    async update(
        @CurrentTenant() id: string,
        @Body() dto: UpdateTenantDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<Tenant> {
        const result = await this.tenantsService.update(id, dto, actor);
        return toApiResponse<Promise<Tenant>>(result);
    }

    @Delete(':id')
    @UseGuards(HydraDeveloperIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'param', key: 'id' })
    @ApiParam({ name: 'id', description: 'Tenant ID', type: String })
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete one tenant by his ID' })
    async delete(
        @CurrentTenant() id: string,
        @CurrentActor() actor: AuthenticatedActor
    ) {
        return await this.tenantsService.delete(id, actor);
    }
}
