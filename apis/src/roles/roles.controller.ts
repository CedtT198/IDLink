import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Delete, UseGuards, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { ApiOperation, ApiTags, ApiParam, ApiHeader, ApiQuery } from '@nestjs/swagger';
import { CreateRoleDto } from './dto/create-role.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { RolesService } from './roles.service';
import { Role } from './roles.schema';
import { type AuthenticatedActor, CurrentActor } from '../auth/decorator/current-actor.decorator';
import { TenantGuard, TenantSource } from '../auth/guards/tenant.guard';
import { ApplicationsService } from '../applications/applications.service';
import { CurrentTenant } from '../auth/decorator/current-tenant.decorator';
import { HydraDeveloperIntrospectionGuard } from '../auth/guards/hydra-developer-introspection.guard';
import { RateLimit } from '../utils/security/rate-limit';

@ApiTags('Roles')
@Controller()
export class RolesController {
    constructor(
        private readonly rolesService: RolesService,
        private readonly appService: ApplicationsService,
    ) {}


    @Get('user/:idUser/roles')
    @RateLimit('READ')
    @UseGuards(HydraDeveloperIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'header' })
    @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Tenant ID' })
    @ApiOperation({ summary: "Get all roles of an user" })
    async findUserRoles(
        @Param('idUser', ParseUUIDPipe) idUser: string,
        @CurrentTenant() idTenant: string,
    ): Promise<Role[]> {
        return await this.rolesService.findUserRolesInTenant(idUser, idTenant);
    }

    @Post('applications/:idApplication/roles')
    @RateLimit('CREATE')
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @ApiOperation({ summary: 'Create role for an application' })
    async create(
        @Param('idApplication', ParseUUIDPipe) idApplication: string,
        @Body() dto: CreateRoleDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<Role> {
        await this.appService.assertOwnedByActor(idApplication, actor);
        return await this.rolesService.createRole(idApplication, dto, actor);
    }

    @Get('tenants/:idTenant/roles')
    @RateLimit('READ')
    @UseGuards(HydraDeveloperIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'param', key: 'idTenant' })
    @ApiParam({ name: 'idTenant', description: 'Tenant ID', type: String })
    @ApiQuery({ name: 'search', required: false, description: 'Filter by role name' })
    @ApiOperation({ summary: "Get all roles in an application by the tenant ID" })
    async findAllRolesInTenant(@CurrentTenant() idTenant: string, @Query('search') search?: string): Promise<Role[]> {
        return await this.rolesService.findAllRolesInTenant(idTenant, search);
    }

    @Get('applications/:idApplication/roles')
    @RateLimit('READ')
    @UseGuards(HydraDeveloperIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'header' })
    @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Tenant ID' })
    @ApiOperation({ summary: "Get all roles in an application by his ID (tenant ID required to check the right application)" })
    async findAllRolesInApp(
        @Param('idApplication', ParseUUIDPipe) idApplication: string,
        @CurrentTenant() idTenant: string
    ): Promise<Role[]> {
        console.log(idApplication);
        console.log(idTenant);
        await this.appService.assertBelongsToTenant(idApplication, idTenant);
        return await this.rolesService.findRolesByApplication(idApplication, idTenant);
    }

    @Post('applications/:idApplication/users/:idUser/roles/assign')
    @RateLimit('WRITE')
    @UseGuards(HydraDeveloperIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'header' })
    @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Tenant ID' })
    @ApiOperation({ summary: 'Assign role to an existing user using IDs' })
    async assign(
        @Param('idApplication', ParseUUIDPipe) idApplication: string,
        @Param('idUser', ParseUUIDPipe) idUser: string,
        @CurrentTenant() idTenant: string,
        @Body() dto: AssignRoleDto,
        @CurrentActor() actor: AuthenticatedActor
    ) {
        await this.appService.assertBelongsToTenant(idApplication, idTenant);
        return await this.rolesService.assignRole(idApplication, idTenant, idUser, dto.idRole, actor);
    }
    
    @Delete('applications/:idApplication/roles/:idRole')
    @RateLimit('DELETE')
    @UseGuards(HydraDeveloperIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'header' })
    @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Tenant ID' })
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete a role from an application' })
    async delete(
        @Param('idApplication', ParseUUIDPipe) idApplication: string,
        @Param('idRole', ParseUUIDPipe) idRole: string,
        @CurrentTenant() idTenant: string,
    ): Promise<void> {
        console.log('DELETE ROLES CALLED');
        console.log(idApplication);
        console.log(idRole);
        console.log(idTenant);
        await this.appService.assertBelongsToTenant(idApplication, idTenant);
        await this.rolesService.delete(idRole, idApplication);
    }

}