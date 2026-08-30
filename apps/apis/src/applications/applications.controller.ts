import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApplicationsService } from "./applications.service";
import { CreateApplicationDto } from './create-application.dto';
import { UpdateApplicationDto } from './update-application.dto';
import { HydraIntrospectionGuard } from '../auth/guards/hydra-introspection.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../roles/roles.decorator';

@ApiTags('applications')
@UseGuards(HydraIntrospectionGuard, RolesGuard)
@Roles('owner', 'developer')
@Controller('applications')
export class ApplicationController{
    constructor(private readonly applicationsService: ApplicationsService) {}

    @Post()
    @ApiOperation({ summary: 'Create an application' })
    create(@Body() dto: CreateApplicationDto) {
        return this.applicationsService.create(dto);
    }

    @Get()
    @Roles('owner')
    @ApiOperation({ summary: 'Get list of all applications with paginated results' })
    findAll(@Query('page') page?: string, @Query('limit') limit?: string) {
        return this.applicationsService.findAll(
            page ? parseInt(page, 10) : 1,
            limit ? parseInt(limit, 10) : 20,
        );
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get list of all applications in one Tenant by his ID' })
    findAllById(@Param('id', ParseUUIDPipe) idTenant: string) {
        return this.applicationsService.findAllByIdTenant(idTenant);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get one application by his ID' })
    findById(@Param('id', ParseUUIDPipe) idApp: string) {
        return this.applicationsService.findById(idApp);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Edit one application by his ID' })
    update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateApplicationDto) {
        return this.applicationsService.update(id, dto);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete one application using his ID' })
    delete(@Param('id', ParseUUIDPipe) id: string) {
        return this.applicationsService.delete(id);
    }
}