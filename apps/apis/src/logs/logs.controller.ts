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

@ApiTags('Logs')
@Controller('logs')
export class LogsController {
    constructor(private readonly logsService: LogsService) {}

    @Get('all')
    @ApiOperation({ summary: 'Get all the logs paginated based on given filter(s)' })
    @ApiPaginatedResponse(Log)
    @UseGuards(HydraIntrospectionGuard, RolesGuard)
    findAll(@Query() filter: FilterLogsDto): Promise<PaginatedResult<Log>> {
        console.log(filter);
        const result =  this.logsService.findAll(filter);
        return toApiResponse<Promise<PaginatedResult<Log>>>(result);
    }
    
    @Get()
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
    @ApiOperation({ summary: 'Get details of one log' })
    findOne(@Param('id', ParseUUIDPipe) idLog: string): Promise<Log> {
        const result = this.logsService.findOne(idLog);
        return toApiResponse<Promise<Log>>(result);
    }
}