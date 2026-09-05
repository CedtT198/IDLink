import { Body, Controller, Get, Headers, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateRoleDto } from './create-role.dto';
import { AssignRoleDto } from './assign-role.dto';
import { RolesService } from './roles.service';
import { HydraIntrospectionGuard } from '../auth/guards/hydra-introspection.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from './roles.decorator';

@ApiTags('roles')
@UseGuards(HydraIntrospectionGuard, RolesGuard)
@Roles('owner', 'developer')
@ApiHeader({ name: 'x-tenant-id', description: 'Your tenant — proves that you are the owner of the application.' })
// @UseGuards(HydraIntrospectionGuard)
@Controller('applications/:idApplication/roles')
export class RolesController {
    constructor(private readonly rolesService: RolesService) {}

    @Post()
    @ApiOperation({ summary: 'Create one role for your application.' })
    create(@Param('idApplication', ParseUUIDPipe) idApplication: string, @Headers('x-tenant-id') idTenant: string, @Body() dto: CreateRoleDto) {
        return this.rolesService.createRole(idApplication, idTenant, dto);
    }

    @Get()
    @ApiOperation({ summary: "Get the list of all the roles in an application by his ID (tenant ID is also required to check the right application)" })
    findRolesByApplication(@Param('idApplication', ParseUUIDPipe) idApplication: string, @Headers('x-tenant-id') idTenant: string,) {
        return this.rolesService.findRolesByApplication(idApplication, idTenant);
    }

    @Post('assign/:idUser')
    @ApiOperation({ summary: 'Assign a role to an existing user using IDs (same verification as findRolesByApplication)' })
    assign(@Param('idApplication', ParseUUIDPipe) idApplication: string, @Param('idUser', ParseUUIDPipe) idUser: string, @Headers('x-tenant-id') idTenant: string, @Body() dto: AssignRoleDto) {
        return this.rolesService.assignRole(idApplication, idTenant, idUser, dto.idRole);
    }
}