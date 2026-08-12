import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApplicationsService } from "./applications.service";
import { CreateApplicationDto } from './create-application.dto';
import { UpdateApplicationDto } from './update-application.dto';

@ApiTags('applications')
@Controller('applications')
export class ApplicationController{
    constructor(private readonly applicationsService: ApplicationsService) {}

    @Post()
    @ApiOperation({ summary: 'Create application' })
    create(@Body() dto: CreateApplicationDto) {
        return this.applicationsService.create(dto);
    }

    @Get()
    @ApiOperation({ summary: 'Get list of all applications with paginated results.' })
    findAll(@Query('page') page?: string, @Query('limit') limit?: string) {
        return this.applicationsService.findAll(
            page ? parseInt(page, 10) : 1,
            limit ? parseInt(limit, 10) : 20,
        );
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get list of all applications with paginated results.' })
    findAllById(@Param('id', ParseUUIDPipe) idTenant: string) {
        return this.applicationsService.findAllById(idTenant);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get one user by his ID' })
    findById(@Param('id', ParseUUIDPipe) id: string) {
        return this.applicationsService.findById(id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Edit one user' })
    update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateApplicationDto) {
        return this.applicationsService.update(id, dto);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete one user' })
    delete(@Param('id', ParseUUIDPipe) id: string) {
        return this.applicationsService.delete(id);
    }
}