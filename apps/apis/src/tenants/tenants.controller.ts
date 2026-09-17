import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags, ApiProperty } from '@nestjs/swagger';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { TenantsService } from './tenants.service';
import { HydraIntrospectionGuard } from '../auth/guards/hydra-introspection.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../roles/decorator/roles.decorator';
import { Environment } from './env/environment.schema';
import { Tenant } from './tenants.schema';
import { Application } from '../applications/applications.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { toApiResponse } from '../utils/serialize-dates.util';
import { IsNotEmpty, IsString } from 'class-validator';
import { ApplicationsService } from '../applications/applications.service';
import { User } from '../users/users.schema';
import { UsersService } from '../users/users.service';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { DevelopersTenantService } from '../tenant-developers/developers-tenant.service';
import { developersTenant } from '../tenant-developers/developers-tenant.schema';
import { type AuthenticatedActor, CurrentActor } from '../auth/decorator/current-actor.decorator';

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
// @UseGuards(HydraIntrospectionGuard, RolesGuard)
// @Roles('owner', 'developer')
@Controller('tenants')
export class TenantsController {
    constructor(
        private readonly tenantsService: TenantsService,
        private readonly appService: ApplicationsService,
        private readonly userService: UsersService,
        private readonly devTenantService: DevelopersTenantService,
    ) {}

    @Post()
    @ApiOperation({ summary: 'Create a tenant' })
    async create(@Body() dto: CreateTenantDto): Promise<Tenant> {
        const result = await this.tenantsService.create(dto);
        await this.devTenantService.create({idDeveloper: dto.idDev, idTenant: result.idTenant});

        await this.setCurrentTenant({idDev: dto.idDev, idTenant: result.idTenant});
        return toApiResponse<Promise<Tenant>>(result)
    }

    @Get()
    @ApiOperation({ summary: 'Get tenants with paginated results' })
    findAll(@Query('page') page?: string, @Query('limit') limit?: string, @Query('search') search?: string): Promise<PaginatedResult<Tenant>> {
        const results = this.tenantsService.findAll(
            page ? parseInt(page, 10) : 1,
            limit ? parseInt(limit, 10) : 20,
            search,
        );
        return toApiResponse<Promise<PaginatedResult<Tenant>>>(results);
    }
    
    @Get(':id/applications')
    @ApiOperation({ summary: 'Get all applications in a Tenant by his ID' })
    findAllApplications(@Param('id', ParseUUIDPipe) idTenant: string): Promise<Application[]> {
        const results = this.appService.findAllByIdTenant(idTenant);
        return toApiResponse<Promise<Application[]>>(results);
    }
    
    @Get(':id/users')
    @ApiOperation({ summary: 'Get all users in a Tenant by his ID' })
    findAllUsers(@Param('id', ParseUUIDPipe) idTenant: string): Promise<User[]> {
        const results = this.userService.findAllUsersInTenant(idTenant);
        return toApiResponse<Promise<User[]>>(results);
    }
    
    @Post('current')
    @ApiOperation({ summary: 'Set new current tenant' })
    setCurrentTenant(@Body() dto: SetCurrentTenantDto): Promise<Tenant> {
        const result = this.tenantsService.setCurrent(dto.idTenant, dto.idDev);
        return toApiResponse<Promise<Tenant>>(result);
    }

    @Get('current/user/:id')
    @ApiOperation({ summary: 'Get current tenant' })
    async getCurrentTenant(@Param('id', ParseUUIDPipe) idUser: string): Promise<Tenant> {
        console.log("GET CURRENT TENANT");
        const result = await this.tenantsService.getCurrent(idUser);
        console.log(idUser);
        console.log(result);
        return toApiResponse<Promise<Tenant>>(result);
    }

    @Get('user/:id')
    @ApiOperation({ summary: 'Get all tenants for user by his ID' })
    findAllDevTenants(@Param('id', ParseUUIDPipe) idUser: string): Promise<Tenant[]> {
        const results = this.tenantsService.findAllDevTenants(idUser);
        return toApiResponse<Promise<Tenant[]>>(results);
    }
    
    @Get('environments')
    @ApiOperation({ summary: 'Get all tenant environments' })
    findAllEnvironments(): Promise<Environment[]> {
        const results = this.tenantsService.findAllEnvironment();
        return toApiResponse<Promise<Environment[]>>(results);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get tenant by his ID' })
    findById(@Param('id', ParseUUIDPipe) id: string): Promise<Tenant> {
        const result = this.tenantsService.findById(id);
        return toApiResponse<Promise<Tenant>>(result);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Edit one tenant by his ID' })
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateTenantDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<Tenant> {
        const result = this.tenantsService.update(id, dto, actor);
        return toApiResponse<Promise<Tenant>>(result);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete one tenant by his ID' })
    delete(@Param('id', ParseUUIDPipe) id: string, @CurrentActor() actor: AuthenticatedActor) {
        return this.tenantsService.delete(id, actor);
    }
}
