import { Controller, Get, Param, ParseUUIDPipe, Query, UseGuards } from '@nestjs/common';
import { LogsService } from './logs.service';
import { FilterLogsDto } from './logs-filter.dto';
import { ApiOperation, ApiTags, } from '@nestjs/swagger';
import { Log } from './logs.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { toApiResponse } from '../utils/serialize-dates.util';
import { ApiPaginatedResponse } from '../utils/api-paginated-response.decorator';
import { HydraIntrospectionGuard } from '../auth/guards/hydra-introspection.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { type AuthenticatedActor, CurrentActor } from '../auth/decorator/current-actor.decorator';
import { TenantGuard, TenantSource } from '../auth/guards/tenant.guard';
import { CurrentTenant } from '../auth/decorator/current-tenant.decorator';

@ApiTags('Logs')
@Controller('logs')
export class LogsController {
    constructor(private readonly logsService: LogsService) {}

    @Get('all')
    @UseGuards(HydraIntrospectionGuard, RolesGuard, TenantGuard)
    @TenantSource({ type: 'query', key: 'idTenant' })
    @ApiOperation({ summary: 'Get all the logs paginated based on given filter(s)' })
    @ApiPaginatedResponse(Log)
    @UseGuards(HydraIntrospectionGuard, RolesGuard)
    findAll(@Query() filter: FilterLogsDto, @CurrentTenant() idTenant: string): Promise<PaginatedResult<Log>> {
        console.log(filter);
        filter.idTenant = idTenant;
        const result =  this.logsService.findAll(filter);
        return toApiResponse<Promise<PaginatedResult<Log>>>(result);
    }
    
    @Get()
    @UseGuards(HydraIntrospectionGuard)
    @ApiOperation({ summary: 'Get paginated list of a given user logs based on given filter(s)' })
    @ApiPaginatedResponse(Log)
    @UseGuards(HydraIntrospectionGuard)
    findAllByActor(@Query() filter: FilterLogsDto, @CurrentActor() actor: AuthenticatedActor): Promise<PaginatedResult<Log>> {
        console.log(filter);
        filter.actorType = actor.type;
        filter.actorId = actor.id;
        const result =  this.logsService.findAll(filter);
        return toApiResponse<Promise<PaginatedResult<Log>>>(result);
    }

    @Get(':id')
    @UseGuards(HydraIntrospectionGuard)
    @ApiOperation({ summary: 'Get details of one log' })
    findOne(@Param('id', ParseUUIDPipe) idLog: string, @CurrentActor() actor: AuthenticatedActor): Promise<Log> {
        const result = this.logsService.findOneForActor(idLog, actor);
        return toApiResponse<Promise<Log>>(result);
    }
}