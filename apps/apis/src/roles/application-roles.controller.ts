import { Body, Controller, Get, Headers, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { HydraIntrospectionGuard } from '../auth/guards/hydra-introspection.guard';
import { ApplicationRolesService } from './application-roles.service';
import { CreateApplicationRoleDto } from './create-application-role.dto';
import { AssignApplicationRoleDto } from './assign-application-role.dto';

@ApiTags('application-roles')
@ApiHeader({ name: 'x-tenant-id', description: 'Ton tenant — prouve que tu es propriétaire de l’application' })
@UseGuards(HydraIntrospectionGuard)
@Controller('applications/:idApplication/roles')
export class ApplicationRolesController {
    constructor(private readonly applicationRolesService: ApplicationRolesService) {}

    @Post()
    @ApiOperation({ summary: 'Create Role for your application.' })
    create(@Param('idApplication', ParseUUIDPipe) idApplication: string, @Headers('x-tenant-id') idTenant: string, @Body() dto: CreateApplicationRoleDto) {
        return this.applicationRolesService.createRole(idApplication, idTenant, dto);
    }

    @Get()
    @ApiOperation({ summary: "List of all the roles in application" })
    findRolesByApplication(@Param('idApplication', ParseUUIDPipe) idApplication: string, @Headers('x-tenant-id') idTenant: string,) {
        return this.applicationRolesService.findRolesByApplication(idApplication, idTenant);
    }

    @Post('assign/:idUser')
    @ApiOperation({ summary: 'Assign a role to an user' })
    assign(@Param('idApplication', ParseUUIDPipe) idApplication: string, @Param('idUser', ParseUUIDPipe) idUser: string, @Headers('x-tenant-id') idTenant: string, @Body() dto: AssignApplicationRoleDto) {
        return this.applicationRolesService.assignRole(idApplication,idTenant,idUser,dto.idApplicationRole);
    }
}