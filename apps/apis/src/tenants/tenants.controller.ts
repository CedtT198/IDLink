import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags, ApiProperty } from '@nestjs/swagger';
import { CreateTenantDto } from './create-tenant.dto';
import { UpdateTenantDto } from './update-tenant.dto';
import { TenantsService } from './tenants.service';
import { HydraIntrospectionGuard } from '../auth/guards/hydra-introspection.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../roles/roles.decorator';
import { Environment } from './environment.schema';
import { Tenant } from './tenants.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { toApiResponse } from '../utils/serialize-dates.util';

export class SetCurrentTenantDto {
    @ApiProperty()
    idTenant!: string;

    @ApiProperty()
    idUser!: string;
}

@ApiTags('Tenants')
@UseGuards(HydraIntrospectionGuard, RolesGuard)
@Roles('owner', 'developer')
@Controller('tenants')
export class TenantsController {
    constructor(private readonly tenantsService: TenantsService) {}

    @Post()
    @ApiOperation({ summary: 'Create a tenant' })
    async create(@Body() dto: CreateTenantDto): Promise<Tenant> {
        const result = this.tenantsService.create(dto, dto.idUser);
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
    
    @Post('current')
    @ApiOperation({ summary: 'Get tenants with paginated results' })
    setCurrentTenant(@Body() dto: SetCurrentTenantDto): Promise<Tenant> {
        const result = this.tenantsService.setCurrent(dto.idTenant, dto.idUser);
        return toApiResponse<Promise<Tenant>>(result);
    }

    @Get('current/user/:id')
    @ApiOperation({ summary: 'Get tenants with paginated results' })
    getCurrentTenant(@Param('id', ParseUUIDPipe) iduser: string): Promise<Tenant> {
        const result = this.tenantsService.getCurrent(iduser);
        return toApiResponse<Promise<Tenant>>(result);
    }

    @Get('user/:id')
    @ApiOperation({ summary: 'Get tenants with paginated results' })
    findAllForUser(@Param('id', ParseUUIDPipe) iduser: string): Promise<Tenant[]> {
        const results = this.tenantsService.findAllForUser(iduser);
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
    update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateTenantDto): Promise<Tenant> {
        const result = this.tenantsService.update(id, dto);
        return toApiResponse<Promise<Tenant>>(result);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete one tenant by his ID' })
    delete(@Param('id', ParseUUIDPipe) id: string) {
        return this.tenantsService.delete(id);
    }
}
