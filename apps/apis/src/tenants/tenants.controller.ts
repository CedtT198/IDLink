import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateTenantDto } from './create-tenant.dto';
import { UpdateTenantDto } from './update-tenant.dto';
import { TenantsService } from './tenants.service';
import { HydraIntrospectionGuard } from '../auth/guards/hydra-introspection.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../roles/roles.decorator';

@ApiTags('tenants')
@UseGuards(HydraIntrospectionGuard, RolesGuard)
@Roles('owner', 'developer')
@Controller('tenants')
export class TenantsController {
    constructor(private readonly tenantsService: TenantsService) {}

    @Post()
    @ApiOperation({ summary: 'Create a new tenant' })
    async signup(@Body() dto: CreateTenantDto) {
        return this.tenantsService.create(dto, dto.idUser);
    }

    @Get()
    @ApiOperation({ summary: 'Get list of all users with paginated results' })
    findAll(@Query('page') page?: string, @Query('limit') limit?: string, @Query('search') search?: string,) {
        return this.tenantsService.findAll(
            page ? parseInt(page, 10) : 1,
            limit ? parseInt(limit, 10) : 20,
            search,
        );
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get one user by his ID' })
    findById(@Param('id', ParseUUIDPipe) id: string) {
        return this.tenantsService.findById(id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Edit one user using his ID' })
    update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateTenantDto) {
        return this.tenantsService.update(id, dto);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete one user using his ID' })
    delete(@Param('id', ParseUUIDPipe) id: string) {
        return this.tenantsService.delete(id);
    }
}