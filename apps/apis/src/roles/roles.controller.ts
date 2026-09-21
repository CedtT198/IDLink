import { Body, Controller, Get, Headers, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateRoleDto } from './dto/create-role.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { RolesService } from './roles.service';
import { HydraIntrospectionGuard } from '../auth/guards/hydra-introspection.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from './decorator/roles.decorator';
import { Role } from './roles.schema';
import { type AuthenticatedActor, CurrentActor } from '../auth/decorator/current-actor.decorator';

@ApiTags('Roles')
@UseGuards(HydraIntrospectionGuard, RolesGuard)
// @Roles('owner', 'developer')
@Controller()
export class RolesController {
    constructor(private readonly rolesService: RolesService) {}

    @Get('user/:idUser/roles')
    @ApiOperation({ summary: "Get all roles in of an user" })
    findUserRoles(@Param('idUser', ParseUUIDPipe) idUser: string): Promise<Role[]> {
        return this.rolesService.findUserRoles(idUser);
    }

    @Post('applications/:idApplication/roles')
    @ApiOperation({ summary: 'Create role for an application' })
    create(@Param('idApplication', ParseUUIDPipe) idApplication: string, @Body() dto: CreateRoleDto, @CurrentActor() actor: AuthenticatedActor): Promise<Role> {
        return this.rolesService.createRole(idApplication, dto, actor);
    }

    @Get('tenants/:idTenant/roles')
    @ApiOperation({ summary: "Get all roles in an application by the tenant ID" })
    findAllRolesInTenant(@Param('idTenant', ParseUUIDPipe) idTenant: string): Promise<Role[]> {
        return this.rolesService.findAllRolesInTenant(idTenant);
    }

    @Get('applications/:idApplication/roles')
    @ApiOperation({ summary: "Get all roles in an application by his ID (tenant ID required to check the right application)" })
    findAllRolesInApp(@Param('idApplication', ParseUUIDPipe) idApplication: string, @Headers('x-tenant-id') idTenant: string): Promise<Role[]> {
        console.log(idApplication);
        console.log(idTenant);
        return this.rolesService.findRolesByApplication(idApplication, idTenant);
    }

    @Post('applications/:idApplication/users/:idUser/roles/assign')
    @ApiOperation({ summary: 'Assign role to an existing user using IDs' })
    assign(
        @Param('idApplication', ParseUUIDPipe) idApplication: string,
        @Param('idUser', ParseUUIDPipe) idUser: string,
        @Headers('x-tenant-id') idTenant: string,
        @Body() dto: AssignRoleDto,
        @CurrentActor() actor: AuthenticatedActor
    ) {
        return this.rolesService.assignRole(idApplication, idTenant, idUser, dto.idRole, actor);
    }
}