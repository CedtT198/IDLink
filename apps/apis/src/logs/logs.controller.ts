import { Controller, Get, Param, ParseUUIDPipe, Query, UseGuards } from '@nestjs/common';
import { LogsService } from './logs.service';
import { FilterLogsDto } from './logs-filter.dto';
import { ApiOperation, ApiTags, ApiQuery } from '@nestjs/swagger';
import { Log } from './logs.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { toApiResponse } from '../utils/serialize-dates.util';
import { ApiPaginatedResponse } from '../utils/api-paginated-response.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { type AuthenticatedActor, CurrentActor } from '../auth/decorator/current-actor.decorator';
import { TenantGuard, TenantSource } from '../auth/guards/tenant.guard';
import { CurrentTenant } from '../auth/decorator/current-tenant.decorator';
import { HydraDeveloperIntrospectionGuard } from '../auth/guards/hydra-developer-introspection.guard';
import { RateLimit } from '../utils/security/rate-limit';

@ApiTags('Logs')
@Controller('logs')
export class LogsController {
    constructor(private readonly logsService: LogsService) {}

    // all tenant logs, doesn't matter who did the action
    @Get('all')
    @RateLimit('READ')
    @UseGuards(HydraDeveloperIntrospectionGuard, RolesGuard, TenantGuard)
    @TenantSource({ type: 'query', key: 'idTenant' })
    @ApiOperation({ summary: 'Get all the logs paginated based on given filter(s)' })
    @ApiQuery({ name: 'idTenant', required: true, type: String, description: 'Tenant ID' })
    @ApiPaginatedResponse(Log)
    findAll(@Query() filter: FilterLogsDto, @CurrentTenant() idTenant: string): Promise<PaginatedResult<Log>> {
        console.log(filter);
        filter.idTenant = idTenant;
        const result =  this.logsService.findAll(filter);
        return toApiResponse<Promise<PaginatedResult<Log>>>(result);
    }
    
    // all tenant logs for a specified user
    @Get()
    @RateLimit('READ')
    @ApiOperation({ summary: 'Get paginated list of a given user logs based on given filter(s)' })
    @ApiPaginatedResponse(Log)
    @UseGuards(HydraDeveloperIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'query', key: 'idTenant' })
    @ApiQuery({ name: 'idTenant', required: true, type: String, description: 'Tenant ID' })
    @ApiPaginatedResponse(Log)
    findAllByActor(
        @Query() filter: FilterLogsDto,
        @CurrentActor() actor: AuthenticatedActor,
        @CurrentTenant() idTenant: string
    ): Promise<PaginatedResult<Log>> {
        console.log(filter);
        filter.actorType = actor.type;
        filter.actorId = actor.id;
        filter.idTenant = idTenant;
        const result =  this.logsService.findAll(filter);
        return toApiResponse<Promise<PaginatedResult<Log>>>(result);
    }

    @Get(':id')
    @RateLimit('READ')
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @ApiOperation({ summary: 'Get details of one log' })
    findOne(@Param('id', ParseUUIDPipe) idLog: string, @CurrentActor() actor: AuthenticatedActor): Promise<Log> {
        const result = this.logsService.findOneForActor(idLog, actor);
        return toApiResponse<Promise<Log>>(result);
    }
}